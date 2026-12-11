from django.db import migrations


def add_meghanas_menu_items(apps, schema_editor):
    Restaurant = apps.get_model('restaurants', 'Restaurant')
    MenuItem = apps.get_model('menu', 'MenuItem')
    restaurant = Restaurant.objects.filter(name__iexact='Meghanas').first()

    if restaurant is None:
        return

    menu_items = [
        ('Idli Vada', 'Soft idlis and crisp vada served with chutneys.', '60.00'),
        ('Paneer Butter Masala', 'Paneer in a rich tomato and butter gravy.', '220.00'),
        ('Chicken Biryani', 'Fragrant basmati rice layered with spiced chicken.', '260.00'),
        ('Veg Fried Rice', 'Wok-tossed rice with seasonal vegetables.', '180.00'),
        ('Gobi Manchurian', 'Crispy cauliflower tossed in a savoury sauce.', '170.00'),
        ('Gulab Jamun', 'Warm milk dumplings finished with a cardamom syrup.', '80.00'),
    ]

    for name, description, price in menu_items:
        MenuItem.objects.get_or_create(
            restaurant=restaurant,
            name=name,
            defaults={
                'description': description,
                'price': price,
                'is_available': True,
            },
        )


class Migration(migrations.Migration):

    dependencies = [
        ('menu', '0001_initial'),
        ('restaurants', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(add_meghanas_menu_items, migrations.RunPython.noop),
    ]
