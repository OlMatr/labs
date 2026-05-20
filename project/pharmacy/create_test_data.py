import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pharmacy.settings')
django.setup()

from pharmacy_app.models import Medicine, Customer


medicines = [
    Medicine(medicine_name='Paracetamol 500mg', price=5.99, quantity_in_stock=120, category='Tablets', prescription_required=False),
    Medicine(medicine_name='Amoxicillin 250mg', price=12.50, quantity_in_stock=0, category='Antibiotics', prescription_required=True),
    Medicine(medicine_name='Vitamin C 1000mg', price=8.99, quantity_in_stock=45, category='Supplements', prescription_required=False),
    Medicine(medicine_name='Ibuprofen 400mg', price=7.49, quantity_in_stock=0, category='Tablets', prescription_required=False),
    Medicine(medicine_name='Aspirin 100mg', price=4.99, quantity_in_stock=200, category='Tablets', prescription_required=False),
]

for med in medicines:
    med.save()
    print(f'Added: {med.medicine_name}')

customers = [
    Customer(name='Іван Петренко', phone='+380501234567', email='ivan@example.com'),
    Customer(name='Марія Шевченко', phone='+380671234567', email='maria@example.com'),
    Customer(name='Олексій Коваленко', phone='+380931234567', email='oleksii@example.com'),
    Customer(name='Олена Мельник', phone='+380961234567', email='olena@example.com'),
    Customer(name='Андрій Бондар', phone='+380731234567', email='andriy@example.com'),
]

for cust in customers:
    cust.save()
    print(f'Added customer: {cust.name}')

print('Done!')