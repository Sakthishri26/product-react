import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { RotateCcw, RotateCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useUpdateProfile, useChangePassword } from "../../hooks/useAccount";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Modal from "../../components/Modal";

const card = "flex flex-col gap-3 rounded-lg bg-white p-6 shadow-md dark:bg-gray-800";
const MAX_PROFILE_IMAGE_SIZE = 512 * 1024;
const PROFILE_IMAGE_OUTPUT_SIZE = 512;
const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const Cropper = lazy(() => import("react-easy-crop"));

function getRotatedSize(width, height, rotation) {
  const radians = (rotation * Math.PI) / 180;
  return {
    width: Math.round(Math.abs(Math.cos(radians) * width) + Math.abs(Math.sin(radians) * height)),
    height: Math.round(Math.abs(Math.sin(radians) * width) + Math.abs(Math.cos(radians) * height)),
  };
}

function createCroppedImage(imageSrc, croppedArea, rotation) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("The selected image could not be opened."));
    image.onload = () => {
      try {
        if (image.width * image.height > 16_000_000) {
          reject(new Error("Choose an image with dimensions no larger than 16 megapixels."));
          return;
        }

        const { width, height } = getRotatedSize(image.width, image.height, rotation);
        const rotatedCanvas = document.createElement("canvas");
        rotatedCanvas.width = width;
        rotatedCanvas.height = height;
        const rotatedContext = rotatedCanvas.getContext("2d");
        if (!rotatedContext) {
          reject(new Error("Your browser could not process this image."));
          return;
        }

        rotatedContext.translate(width / 2, height / 2);
        rotatedContext.rotate((rotation * Math.PI) / 180);
        rotatedContext.drawImage(image, -image.width / 2, -image.height / 2);

        const outputCanvas = document.createElement("canvas");
        outputCanvas.width = PROFILE_IMAGE_OUTPUT_SIZE;
        outputCanvas.height = PROFILE_IMAGE_OUTPUT_SIZE;
        const outputContext = outputCanvas.getContext("2d");
        if (!outputContext) {
          reject(new Error("Your browser could not process this image."));
          return;
        }
        outputContext.drawImage(
          rotatedCanvas,
          croppedArea.x,
          croppedArea.y,
          croppedArea.width,
          croppedArea.height,
          0,
          0,
          PROFILE_IMAGE_OUTPUT_SIZE,
          PROFILE_IMAGE_OUTPUT_SIZE
        );
        resolve(outputCanvas.toDataURL("image/jpeg", 0.85));
      } catch {
        reject(new Error("Your browser could not process this image."));
      }
    };
    image.src = imageSrc;
  });
}

function Profile() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const imageInput = useRef(null);
  const [imageError, setImageError] = useState("");
  const [cropImage, setCropImage] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedArea, setCroppedArea] = useState(null);
  const [isPreparingImage, setIsPreparingImage] = useState(false);

  const nameForm = useForm({ defaultValues: { name: user?.name ?? "" } });
  const passwordForm = useForm({ defaultValues: { oldPassword: "", newPassword: "" } });

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedArea(areaPixels);
  }, []);

  function uploadProfileImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImageError("");
    if (!PROFILE_IMAGE_TYPES.includes(file.type)) {
      setImageError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      setImageError("Profile images must be 512 KB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setImageError("The selected image could not be read.");
        return;
      }
      setCropImage(reader.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setCroppedArea(null);
    };
    reader.onerror = () => setImageError("The selected image could not be read.");
    reader.readAsDataURL(file);
  }

  async function saveCroppedImage() {
    if (!cropImage || !croppedArea) return;

    setImageError("");
    setIsPreparingImage(true);
    try {
      const profileImage = await createCroppedImage(cropImage, croppedArea, rotation);
      updateProfile.mutate(
        { profileImage },
        { onSuccess: () => setCropImage("") }
      );
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "The selected image could not be processed.");
    } finally {
      setIsPreparingImage(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <section className={card}>
        <h1 className="text-2xl font-bold">Profile photo</h1>
        <div className="flex items-center gap-4">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={`${user.name}'s profile`}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white">
              {user?.name?.trim()?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <p className="font-semibold">{user?.name}</p>
            <Button
              type="button"
              onClick={() => imageInput.current?.click()}
              loading={updateProfile.isPending}
              loadingText="Uploading..."
              className="self-start"
            >
              Choose photo
            </Button>
          </div>
        </div>
        <input
          ref={imageInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Choose a profile photo"
          onChange={uploadProfileImage}
          className="sr-only"
        />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          JPG, PNG, or WebP; maximum size 512 KB. Crop, zoom, and rotate before saving.
        </p>
        {imageError && <p className="text-sm text-red-600">{imageError}</p>}
      </section>

      {cropImage && (
        <Modal title="Adjust profile photo" onClose={() => setCropImage("")}>
          <div className="flex flex-col gap-4">
            <Suspense
              fallback={
                <div className="flex h-72 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-500 dark:bg-gray-700 dark:text-gray-300">
                  Loading photo editor...
                </div>
              }
            >
              <div className="relative h-72 w-full overflow-hidden rounded-lg bg-gray-900">
                <Cropper
                  image={cropImage}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={1}
                  cropShape="round"
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
            </Suspense>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Zoom
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="w-full accent-blue-600"
              />
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRotation((value) => (value - 90 + 360) % 360)}
                className="inline-flex flex-1 items-center justify-center gap-2"
              >
                <RotateCcw size={16} />
                Rotate left
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRotation((value) => (value + 90) % 360)}
                className="inline-flex flex-1 items-center justify-center gap-2"
              >
                <RotateCw size={16} />
                Rotate right
              </Button>
            </div>
            {imageError && <p className="text-sm text-red-600">{imageError}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setCropImage("")}>
                Cancel
              </Button>
              <Button
                type="button"
                onClick={saveCroppedImage}
                loading={isPreparingImage || updateProfile.isPending}
                loadingText={isPreparingImage ? "Preparing..." : "Uploading..."}
                disabled={!croppedArea}
              >
                Save photo
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <form
        onSubmit={nameForm.handleSubmit((values) => updateProfile.mutate({ name: values.name.trim() }))}
        noValidate
        className={card}
      >
        <h2 className="text-2xl font-bold">My Profile</h2>
        <p className="text-gray-500 dark:text-gray-400">
          {user?.email} ({user?.role})
        </p>
        <Input
          label="Name"
          error={nameForm.formState.errors.name?.message}
          {...nameForm.register("name", { required: "Name is required" })}
        />
        <Button type="submit" loading={updateProfile.isPending} loadingText="Saving...">
          Save name
        </Button>
      </form>

      <form
        onSubmit={passwordForm.handleSubmit((values) =>
          changePassword.mutate(values, { onSuccess: () => passwordForm.reset() })
        )}
        noValidate
        className={card}
      >
        <h2 className="text-xl font-bold">Change password</h2>
        <Input
          label="Old password"
          type="password"
          error={passwordForm.formState.errors.oldPassword?.message}
          {...passwordForm.register("oldPassword", { required: "Old password is required" })}
        />
        <Input
          label="New password"
          type="password"
          error={passwordForm.formState.errors.newPassword?.message}
          {...passwordForm.register("newPassword", {
            required: "New password is required",
            minLength: { value: 6, message: "Password must be at least 6 characters" },
          })}
        />
        <Button type="submit" loading={changePassword.isPending} loadingText="Saving...">
          Change password
        </Button>
      </form>
    </div>
  );
}

export default Profile;
