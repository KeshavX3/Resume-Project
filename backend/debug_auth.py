from app.database.session import SessionLocal
from app.models.models import User
from app.auth.password import verify_password, get_password_hash

db = SessionLocal()
u = db.query(User).filter(User.email == "alex@devsync.io").first()
print("User found:", u.email if u else "None")
if u:
    print("Password match test:", verify_password("password123", u.hashed_password))

db.close()
