"""Authentication Service for ClipTagAI"""
from datetime import datetime, timedelta
from typing import Optional
import jwt
from passlib.context import CryptContext
from motor.motor_asyncio import AsyncIOMotorDatabase

from models.user import User, UserInDB, UserCredits
from config import JWT_SECRET_KEY, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, PLAN_CREDITS

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

class AuthService:
    """Service for authentication operations"""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db.users
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a password"""
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a password against hash"""
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def create_access_token(user_id: str, email: str) -> tuple[str, int]:
        """Create a JWT access token"""
        expires_delta = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        expire = datetime.utcnow() + expires_delta
        
        payload = {
            'sub': user_id,
            'email': email,
            'exp': expire,
            'iat': datetime.utcnow(),
            'type': 'access'
        }
        
        token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
        return token, int(expires_delta.total_seconds())
    
    @staticmethod
    def decode_token(token: str) -> Optional[dict]:
        """Decode and validate a JWT token"""
        try:
            payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    async def get_user_by_email(self, email: str) -> Optional[UserInDB]:
        """Get user by email"""
        user_doc = await self.collection.find_one({'email': email.lower()})
        if user_doc:
            return UserInDB(**user_doc)
        return None
    
    async def get_user_by_id(self, user_id: str) -> Optional[UserInDB]:
        """Get user by ID"""
        user_doc = await self.collection.find_one({'id': user_id})
        if user_doc:
            return UserInDB(**user_doc)
        return None
    
    async def create_user(self, email: str, password: str, name: Optional[str] = None) -> UserInDB:
        """Create a new user"""
        # Get default credits for free plan
        plan_config = PLAN_CREDITS['free']
        credits = UserCredits(
            videos_remaining=plan_config['videos_per_month'],
            export_minutes_remaining=plan_config['export_minutes'],
            voiceover_minutes_remaining=plan_config['voiceover_minutes'],
            ai_images_remaining=plan_config['ai_images']
        )
        
        user = UserInDB(
            email=email.lower(),
            password_hash=self.hash_password(password),
            name=name,
            plan='free',
            credits=credits
        )
        
        await self.collection.insert_one(user.dict())
        return user
    
    async def update_user(self, user_id: str, updates: dict) -> Optional[UserInDB]:
        """Update user data"""
        updates['updated_at'] = datetime.utcnow()
        result = await self.collection.update_one(
            {'id': user_id},
            {'$set': updates}
        )
        if result.modified_count:
            return await self.get_user_by_id(user_id)
        return None
    
    async def authenticate(self, email: str, password: str) -> Optional[UserInDB]:
        """Authenticate user with email and password"""
        user = await self.get_user_by_email(email)
        if not user:
            return None
        if not self.verify_password(password, user.password_hash):
            return None
        return user
    
    async def upgrade_plan(self, user_id: str, new_plan: str) -> Optional[UserInDB]:
        """Upgrade user's plan"""
        if new_plan not in PLAN_CREDITS:
            return None
        
        plan_config = PLAN_CREDITS[new_plan]
        updates = {
            'plan': new_plan,
            'credits': UserCredits(
                videos_remaining=plan_config['videos_per_month'],
                export_minutes_remaining=plan_config['export_minutes'],
                voiceover_minutes_remaining=plan_config['voiceover_minutes'],
                ai_images_remaining=plan_config['ai_images']
            ).dict()
        }
        
        return await self.update_user(user_id, updates)
