
import stripe
from django.conf import settings

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer


stripe.api_key = settings.STRIPE_SECRET_KEY


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def initiate_payment(request):

    order_id = request.data.get('order_id')
    payment_method = request.data.get('payment_method')

    # Validate input
    if not order_id or not payment_method:
        return Response(
            {'error': 'Order ID and payment method are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if payment_method not in ['COD', 'UPI', 'CARD']:
        return Response(
            {'error': 'Invalid payment method'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Get order belonging to logged-in user
    try:
        order = Order.objects.get(
            id=order_id,
            customer=request.user
        )
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if order.status == 'Cancelled':
        return Response(
            {'error': 'Payment cannot be initiated for a cancelled order'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Check existing payment
    payment = Payment.objects.filter(order=order).first()

    if payment:

        if payment.payment_status == 'Successful':
            return Response(
                {'error': 'This order has already been paid'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment.payment_status == 'Refunded':
            return Response(
                {'error': 'This payment has already been refunded'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment.payment_status == 'Pending':
            return Response(
                {'error': 'A payment is already pending for this order'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Retry failed payment
        payment.amount = order.total_amount
        payment.payment_method = payment_method
        payment.payment_status = 'Pending'
        payment.transaction_id = None
        payment.payment_intent_id = None
        payment.save()

    else:
        payment = Payment.objects.create(
            order=order,
            amount=order.total_amount,
            payment_method=payment_method,
            payment_status='Pending'
        )

    # Cash on Delivery
    if payment_method == 'COD':

        serializer = PaymentSerializer(payment)

        return Response(
            {
                'message': 'COD payment initiated successfully',
                'payment': serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    # Create Stripe PaymentIntent
    try:

        intent = stripe.PaymentIntent.create(
            amount=int(order.total_amount * 100),
            currency='inr',
            automatic_payment_methods={
                'enabled': True
            },
            metadata={
                'order_id': str(order.id),
                'user_id': str(request.user.id)
            }
        )

        payment.payment_intent_id = intent.id
        payment.transaction_id = intent.id
        payment.save(
            update_fields=[
                'payment_intent_id',
                'transaction_id'
            ]
        )

        return Response(
            {
                'message': 'Stripe payment initiated successfully',
                'payment_id': payment.id,
                'client_secret': intent.client_secret,
                'publishable_key': settings.STRIPE_PUBLISHABLE_KEY,
                'amount': str(payment.amount),
                'currency': 'INR'
            },
            status=status.HTTP_201_CREATED
        )

    except stripe.StripeError as e:

        payment.payment_status = 'Failed'
        payment.save(update_fields=['payment_status'])

        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_payment(request):

    payment_id = request.data.get('payment_id')

    if not payment_id:
        return Response(
            {'error': 'Payment ID is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Get payment belonging to logged-in user
    try:
        payment = Payment.objects.select_related('order').get(
            id=payment_id,
            order__customer=request.user
        )

    except Payment.DoesNotExist:
        return Response(
            {'error': 'Payment not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Already successful
    if payment.payment_status == 'Successful':
        return Response({
            'message': 'Payment verified successfully',
            'payment_id': payment.id,
            'order_id': payment.order_id,
            'amount': str(payment.amount),
            'payment_status': payment.payment_status
        }, status=status.HTTP_200_OK)

    # Check online payment
    if payment.payment_method == 'COD' or not payment.payment_intent_id:
        return Response(
            {'error': 'This payment cannot be verified online'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Retrieve PaymentIntent from Stripe
    try:

        intent = stripe.PaymentIntent.retrieve(
            payment.payment_intent_id
        )

    except stripe.StripeError as e:

        return Response(
            {
                'error': 'Unable to retrieve payment from Stripe',
                'details': str(e)
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # Convert Stripe metadata safely into a dictionary
    try:
        metadata = intent.metadata.to_dict()
    except (AttributeError, TypeError):
        metadata = dict(intent.metadata) if intent.metadata else {}

    # Expected payment amount in paise
    expected_amount = int(payment.amount * 100)

    # Verify order and user metadata
    metadata_matches = (
        metadata.get('order_id') == str(payment.order_id)
        and metadata.get('user_id') == str(request.user.id)
    )

    # Verify all Stripe payment details
    if (
        intent.status != 'succeeded'
        or intent.amount_received != expected_amount
        or intent.currency.lower() != 'inr'
        or not metadata_matches
    ):

        return Response(
            {
                'error': 'Payment verification failed',
                'stripe_status': intent.status,
                'amount_received': intent.amount_received,
                'expected_amount': expected_amount,
                'currency': intent.currency,
                'metadata_matches': metadata_matches
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    # Update payment only after successful verification
    payment.payment_status = 'Successful'
    payment.transaction_id = intent.id

    payment.save(
        update_fields=[
            'payment_status',
            'transaction_id'
        ]
    )

    return Response({
        'message': 'Payment verified successfully',
        'payment_id': payment.id,
        'order_id': payment.order_id,
        'amount': str(payment.amount),
        'payment_status': payment.payment_status
    }, status=status.HTTP_200_OK)
