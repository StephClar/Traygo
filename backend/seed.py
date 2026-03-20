from app.database import SessionLocal, engine
from app import models
from app.auth import hash_password

models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

users = [
    models.User(name="Admin User", email="admin@traygo.app", hashed_password=hash_password("admin123"), role="admin"),
    models.User(name="Canteen Staff", email="staff@traygo.app", hashed_password=hash_password("staff123"), role="staff"),
    models.User(name="Student Demo", email="student@traygo.app", hashed_password=hash_password("student123"), role="student"),
]

menu_items = [
    models.MenuItem(name="Idli (2 pcs)", description="Steamed rice cakes with sambar & chutney", price=25, calories=150, protein=4, carbs=30, category="breakfast"),
    models.MenuItem(name="Dosa", description="Crispy rice crepe with chutney", price=30, calories=200, protein=5, carbs=35, category="breakfast"),
    models.MenuItem(name="Veg Rice Meal", description="Rice, dal, sabzi, papad, pickle", price=60, calories=550, protein=12, carbs=90, category="lunch"),
    models.MenuItem(name="Chicken Biryani", description="Fragrant basmati rice with chicken", price=90, calories=650, protein=30, carbs=75, category="lunch"),
    models.MenuItem(name="Samosa (2 pcs)", description="Crispy potato-filled pastry", price=20, calories=180, protein=3, carbs=25, category="snacks"),
    models.MenuItem(name="Tea", description="Hot masala chai", price=10, calories=50, protein=1, carbs=8, category="beverages"),
    models.MenuItem(name="Coffee", description="South Indian filter coffee", price=15, calories=60, protein=1, carbs=10, category="beverages"),
    models.MenuItem(name="Paneer Butter Masala + Roti", description="Cottage cheese in rich tomato gravy", price=80, calories=500, protein=18, carbs=45, category="lunch"),
]

for u in users:
    existing = db.query(models.User).filter(models.User.email == u.email).first()
    if not existing:
        db.add(u)

for m in menu_items:
    existing = db.query(models.MenuItem).filter(models.MenuItem.name == m.name).first()
    if not existing:
        db.add(m)

db.commit()
db.close()
print("Database seeded successfully!")