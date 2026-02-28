from PIL import Image
import pillow_heif
import os
import uuid

# enable HEIC
pillow_heif.register_heif_opener()

def save_image(file, folder="uploads/photos"):
    os.makedirs(folder, exist_ok=True)

    ext = file.filename.split(".")[-1].lower()
    filename = f"{uuid.uuid4().hex}.jpg"   # always save as jpg
    path = os.path.join(folder, filename)

    image = Image.open(file.file)
    image = image.convert("RGB")   # required for jpg
    image.save(path, "JPEG", quality=90)

    return path
