from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Workspace, WorkspaceMember, WorkspaceRole
from app.schemas.schemas import UserCreate, UserOut, Token
from app.auth.password import get_password_hash, verify_password
from app.auth.jwt import create_access_token
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check existing user
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address already registered"
        )
    
    # Generate avatar url if none provided
    avatar_url = user_in.avatar_url or f"https://api.dicebear.com/7.x/initials/svg?seed={user_in.full_name}"
    
    user = User(
        email=user_in.email.lower(),
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        avatar_url=avatar_url,
        bio=user_in.bio
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create default workspace for new user
    workspace_name = f"{user.full_name.split()[0]}'s Workspace"
    slug = f"{user.full_name.lower().replace(' ', '-')}-workspace-{user.id}"
    default_ws = Workspace(
        name=workspace_name,
        slug=slug,
        description="Default workspace created automatically",
        owner_id=user.id
    )
    db.add(default_ws)
    db.commit()
    db.refresh(default_ws)

    member = WorkspaceMember(
        workspace_id=default_ws.id,
        user_id=user.id,
        role=WorkspaceRole.OWNER.value
    )
    db.add(member)
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return Token(access_token=token, token_type="bearer", user=UserOut.model_validate(user))

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username.lower()).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = create_access_token({"sub": str(user.id)})
    return Token(access_token=token, token_type="bearer", user=UserOut.model_validate(user))

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
