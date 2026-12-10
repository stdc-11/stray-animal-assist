import { useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import {
  FieldError,
  PhotoDrop,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/site/form-fields';
import { SiteButton } from '@/components/site/site-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Rescue, Shelter } from '@/data/rescues';
import {
  checkPhotos,
  goodWithOptions,
  photoRules,
  rescueGenderOptions,
  rescueProfileSchema,
  rescueStatusOptions,
  rescueTypeOptions,
  zodFieldErrors,
  type FieldErrors,
} from '@/lib/inquiry-schemas';
import { slugifyRescueName } from '@/lib/admin-prototype-store';

export type RescueDraft = Partial<Omit<Rescue, 'slug'>> & { slug?: string };

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function RescueProfileDialog({
  open,
  onOpenChange,
  editingRescue,
  initialDraft,
  shelters,
  onSubmitRescue,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRescue: Rescue | null;
  initialDraft?: RescueDraft | null;
  shelters: Shelter[];
  onSubmitRescue: (values: Omit<Rescue, 'slug'> & { slug?: string }) => Promise<void>;
  submitting: boolean;
}) {
  const isEditing = editingRescue !== null;
  const defaultShelter = shelters[0]?.slug ?? 'talisay';

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [type, setType] = useState<Rescue['type']>('Dog');
  const [gender, setGender] = useState<Rescue['gender']>('Male');
  const [age, setAge] = useState('');
  const [shelter, setShelter] = useState(defaultShelter);
  const [status, setStatus] = useState<Rescue['status']>('Available');
  const [personality, setPersonality] = useState('');
  const [goodWith, setGoodWith] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!open) return;
    const source = editingRescue ?? initialDraft ?? {};
    setName(source.name ?? '');
    setSlug(source.slug ?? '');
    setType(source.type ?? 'Dog');
    setGender(source.gender ?? 'Male');
    setAge(source.age ?? '');
    setShelter(source.shelter ?? defaultShelter);
    setStatus(source.status ?? 'Available');
    setPersonality(source.personality ?? '');
    setGoodWith(source.goodWith ?? []);
    setCustomTag('');
    setExistingPhotos(source.photos ?? []);
    setUploadedFiles([]);
    setPhotoUrlInput('');
    setErrors({});
  }, [open, editingRescue, initialDraft, defaultShelter]);

  const toggleGoodWith = (tag: string) => {
    setGoodWith((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const addCustomTag = () => {
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (!goodWith.includes(trimmed)) {
      setGoodWith((prev) => [...prev, trimmed]);
    }
    setCustomTag('');
  };

  const addPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    if (!existingPhotos.includes(trimmed)) {
      setExistingPhotos((prev) => [...prev, trimmed]);
    }
    setPhotoUrlInput('');
  };

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const { [field]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = rescueProfileSchema.safeParse({
      name,
      type,
      age,
      gender,
      shelter,
      status,
      personality,
      goodWith,
    });
    const nextErrors: FieldErrors = parsed.success ? {} : zodFieldErrors(parsed.error);

    if (uploadedFiles.length > 0) {
      const photoMsg = checkPhotos(uploadedFiles, photoRules.animalPhotos);
      if (photoMsg) nextErrors['animalPhotos'] = photoMsg;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const uploadedUrls = await Promise.all(uploadedFiles.map(fileToDataUrl));
    const photos = [...existingPhotos, ...uploadedUrls.filter(Boolean)];

    if (!parsed.success) return;
    await onSubmitRescue({
      ...(isEditing ? {} : slug.trim() ? { slug: slug.trim() } : {}),
      name: parsed.data.name,
      type: parsed.data.type,
      age: parsed.data.age,
      gender: parsed.data.gender,
      shelter: parsed.data.shelter,
      status: parsed.data.status,
      personality: parsed.data.personality,
      goodWith: parsed.data.goodWith,
      photos,
    });
  };

  const availableTags = Array.from(new Set([...goodWithOptions, ...goodWith]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='text-xl'>
            {isEditing ? `Edit ${editingRescue.name}` : 'Post a New Rescue Profile'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update profile details, status, or photos shown on the rescues page.'
              : 'Create a rescue profile to publish on the rescues page.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className='space-y-4'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <TextField
              name='name'
              label='Animal name'
              placeholder='e.g. Bantay'
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError('name');
              }}
              errors={errors}
              maxLength={80}
            />
            <TextField
              name='slug'
              label={isEditing ? 'Profile slug (locked)' : 'URL slug (optional)'}
              placeholder={name ? slugifyRescueName(name) : 'auto-generated'}
              value={slug}
              disabled={isEditing}
              onChange={(e) => setSlug(e.target.value)}
              errors={errors}
              hint={
                isEditing
                  ? `/rescues/${editingRescue.slug}`
                  : `Preview: /rescues/${slug.trim() ? slugifyRescueName(slug) : slugifyRescueName(name || 'rescue')}`
              }
              maxLength={80}
            />
          </div>

          <div className='grid gap-4 sm:grid-cols-3'>
            <SelectField
              name='type'
              label='Type'
              options={rescueTypeOptions}
              value={type}
              onChange={(e) => {
                setType(e.target.value as Rescue['type']);
                clearFieldError('type');
              }}
              errors={errors}
            />
            <SelectField
              name='gender'
              label='Gender'
              options={rescueGenderOptions}
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as Rescue['gender']);
                clearFieldError('gender');
              }}
              errors={errors}
            />
            <TextField
              name='age'
              label='Age'
              placeholder='e.g. 2 years'
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                clearFieldError('age');
              }}
              errors={errors}
              maxLength={40}
            />
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <label className='block text-sm font-semibold text-ink-soft'>
              Shelter
              <select
                name='shelter'
                value={shelter}
                onChange={(e) => {
                  setShelter(e.target.value);
                  clearFieldError('shelter');
                }}
                aria-invalid={!!errors['shelter']}
                className='mt-[7px] w-full rounded-[10px] border border-line-input bg-card/95 px-3.5 py-3 text-[15px] font-normal text-foreground outline-none transition focus:border-plum focus:ring-2 focus:ring-accent'
              >
                {shelters.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name} ({s.location})
                  </option>
                ))}
              </select>
              <FieldError message={errors['shelter']} />
            </label>

            <SelectField
              name='status'
              label='Adoption status'
              options={rescueStatusOptions}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as Rescue['status']);
                clearFieldError('status');
              }}
              errors={errors}
            />
          </div>

          <TextAreaField
            name='personality'
            label='Personality & story'
            rows={3}
            placeholder='Describe temperament, favorite activities, and what kind of home suits them.'
            value={personality}
            onChange={(e) => {
              setPersonality(e.target.value);
              clearFieldError('personality');
            }}
            errors={errors}
            maxLength={2000}
          />

          <div className='space-y-2'>
            <p className='text-sm font-semibold text-ink-soft'>Gets along with</p>
            <div className='flex flex-wrap gap-2'>
              {availableTags.map((tag) => {
                const active = goodWith.includes(tag);
                return (
                  <button
                    key={tag}
                    type='button'
                    aria-pressed={active}
                    onClick={() => toggleGoodWith(tag)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-foreground bg-foreground text-primary-foreground'
                        : 'border-line-input bg-card text-muted-foreground hover:border-foreground/40'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className='flex gap-2 pt-1'>
              <input
                type='text'
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder='Add custom tag (e.g. Apartment-friendly)'
                className='h-9 flex-1 rounded-[10px] border border-line-input bg-card px-3 text-sm outline-none focus:border-plum'
              />
              <SiteButton type='button' variant='secondary' size='sm' onClick={addCustomTag}>
                <Plus className='size-4' /> Add
              </SiteButton>
            </div>
          </div>

          <div className='space-y-3'>
            {existingPhotos.length > 0 && (
              <div>
                <p className='text-sm font-semibold text-ink-soft'>Saved photos</p>
                <ul className='mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-4'>
                  {existingPhotos.map((src, index) => (
                    <li
                      key={`${src}-${index}`}
                      className='relative overflow-hidden rounded-[10px] border border-line-strong bg-surface-soft'
                    >
                      <img
                        src={src}
                        alt={`${name || 'Rescue'} photo ${index + 1}`}
                        className='aspect-square w-full object-cover'
                      />
                      <button
                        type='button'
                        aria-label={`Remove saved photo ${index + 1}`}
                        onClick={() =>
                          setExistingPhotos((prev) => prev.filter((_, i) => i !== index))
                        }
                        className='absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-foreground/75 text-primary-foreground hover:bg-foreground'
                      >
                        <X className='size-4' />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <PhotoDrop
              name='animalPhotos'
              label='Upload new photos (optional)'
              hint='Added photos will display on the rescues directory and animal profile.'
              files={uploadedFiles}
              onChange={(files) => {
                setUploadedFiles(files);
                clearFieldError('animalPhotos');
              }}
              max={5}
              errors={errors}
            />

            <div className='flex gap-2'>
              <input
                type='url'
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder='Or paste a photo URL (e.g. /api/photos/badabing.jpg)'
                className='h-9 flex-1 rounded-[10px] border border-line-input bg-card px-3 text-sm outline-none focus:border-plum'
              />
              <SiteButton type='button' variant='secondary' size='sm' onClick={addPhotoUrl}>
                Add URL
              </SiteButton>
            </div>
          </div>

          <DialogFooter className='gap-2 pt-3'>
            <SiteButton
              type='button'
              variant='secondary'
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </SiteButton>
            <SiteButton type='submit' variant='primary' disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Post Rescue Profile'}
            </SiteButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
