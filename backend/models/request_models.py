from pydantic import BaseModel
from typing import List

class DeletePhotosRequest(BaseModel):
    photo_ids: List[int]
