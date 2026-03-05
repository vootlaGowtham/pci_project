from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()

passwords = ["manager@1234", "policy@1234", "claim@1234"]

for pwd in passwords:
    hashed = bcrypt.generate_password_hash(pwd).decode("utf-8")
    print(f"{pwd} -> {hashed}")