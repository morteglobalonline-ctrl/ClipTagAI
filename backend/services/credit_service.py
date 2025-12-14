"""Credit Service for ClipTagAI"""
from datetime import datetime, timedelta
from typing import Optional, Tuple
from motor.motor_asyncio import AsyncIOMotorDatabase

from models.user import User, UserCredits
from config import PLAN_CREDITS

class CreditService:
    """Service for managing user credits"""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.users = db.users
    
    async def get_user_credits(self, user_id: str) -> Optional[UserCredits]:
        """Get user's current credits"""
        user_doc = await self.users.find_one({'id': user_id})
        if user_doc and 'credits' in user_doc:
            return UserCredits(**user_doc['credits'])
        return None
    
    async def check_and_reset_credits(self, user_id: str) -> Optional[UserCredits]:
        """Check if credits need to be reset (monthly) and reset if needed"""
        user_doc = await self.users.find_one({'id': user_id})
        if not user_doc:
            return None
        
        credits = UserCredits(**user_doc.get('credits', {}))
        plan = user_doc.get('plan', 'free')
        
        # Check if a month has passed since last reset
        if datetime.utcnow() - credits.last_reset > timedelta(days=30):
            plan_config = PLAN_CREDITS.get(plan, PLAN_CREDITS['free'])
            new_credits = UserCredits(
                videos_remaining=plan_config['videos_per_month'],
                export_minutes_remaining=plan_config['export_minutes'],
                voiceover_minutes_remaining=plan_config['voiceover_minutes'],
                ai_images_remaining=plan_config['ai_images'],
                last_reset=datetime.utcnow()
            )
            
            await self.users.update_one(
                {'id': user_id},
                {'$set': {'credits': new_credits.dict()}}
            )
            return new_credits
        
        return credits
    
    async def use_video_credit(self, user_id: str) -> Tuple[bool, str]:
        """Use one video credit"""
        credits = await self.check_and_reset_credits(user_id)
        if not credits:
            return False, 'User not found'
        
        if credits.videos_remaining <= 0:
            return False, 'No video credits remaining. Please upgrade your plan.'
        
        await self.users.update_one(
            {'id': user_id},
            {'$inc': {'credits.videos_remaining': -1}}
        )
        return True, 'Credit used successfully'
    
    async def use_export_minutes(self, user_id: str, minutes: float) -> Tuple[bool, str]:
        """Use export minutes"""
        credits = await self.check_and_reset_credits(user_id)
        if not credits:
            return False, 'User not found'
        
        if credits.export_minutes_remaining < minutes:
            return False, f'Insufficient export minutes. You have {credits.export_minutes_remaining} minutes remaining.'
        
        await self.users.update_one(
            {'id': user_id},
            {'$inc': {'credits.export_minutes_remaining': -minutes}}
        )
        return True, 'Export minutes used successfully'
    
    async def use_voiceover_minutes(self, user_id: str, minutes: float) -> Tuple[bool, str]:
        """Use voiceover minutes"""
        credits = await self.check_and_reset_credits(user_id)
        if not credits:
            return False, 'User not found'
        
        if credits.voiceover_minutes_remaining < minutes:
            return False, f'Insufficient voiceover minutes. You have {credits.voiceover_minutes_remaining} minutes remaining.'
        
        await self.users.update_one(
            {'id': user_id},
            {'$inc': {'credits.voiceover_minutes_remaining': -minutes}}
        )
        return True, 'Voiceover minutes used successfully'
    
    async def use_ai_image_credit(self, user_id: str, count: int = 1) -> Tuple[bool, str]:
        """Use AI image credits"""
        credits = await self.check_and_reset_credits(user_id)
        if not credits:
            return False, 'User not found'
        
        if credits.ai_images_remaining < count:
            return False, f'Insufficient AI image credits. You have {credits.ai_images_remaining} remaining.'
        
        await self.users.update_one(
            {'id': user_id},
            {'$inc': {'credits.ai_images_remaining': -count}}
        )
        return True, 'AI image credits used successfully'
    
    async def add_credits(self, user_id: str, credit_type: str, amount: int) -> Tuple[bool, str]:
        """Add credits to user (for purchases, bonuses, etc.)"""
        field_map = {
            'videos': 'credits.videos_remaining',
            'export': 'credits.export_minutes_remaining',
            'voiceover': 'credits.voiceover_minutes_remaining',
            'ai_images': 'credits.ai_images_remaining'
        }
        
        if credit_type not in field_map:
            return False, 'Invalid credit type'
        
        result = await self.users.update_one(
            {'id': user_id},
            {'$inc': {field_map[credit_type]: amount}}
        )
        
        if result.modified_count:
            return True, f'{amount} {credit_type} credits added'
        return False, 'Failed to add credits'
