import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNoindex } from '@/hooks/useNoindex';
import { useNotify } from '@/admin/Notifications';
import { PROPERTY_TYPES, formatNaira } from '@/lib/properties';
import { MAX_IMAGES, validateFiles, uploadImages } from '@/lib/uploads';
import {
  Plus, Pencil, Trash2, X, Upload, ArrowLeft, ArrowRight, Power,
} from 'lucide-react';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_FORM = {
  id: null,
  slug: '',
  title: '',
  location: '',
  price: '',
  propertyType: 'Mini Flat',
  description: '',
  available: true,
  existingImages: [],
  newFiles: [],
};

export function AdminProperties() {
  useNoindex();
  const { notifyError, notifySuccess } = useNotify();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      notifyError('Could not load properties', 'Please try again in a moment.');
    } else {
      setProperties(data ?? []);
    }
    setLoading(false);
  }, [notifyError]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const slug = slugify(editing.slug || editing.title);
      if (!slug || !editing.title.trim() || !editing.location.trim() || !editing.price) {
        throw new Error('Title, location, and price are required.');
      }
      const price = Number(editing.price);
      if (Number.isNaN(price) || price < 0) {
        throw new Error('Please enter a valid price.');
      }

      let allImages = [...editing.existingImages];
      if (editing.newFiles.length > 0) {
        const errors = validateFiles(editing.newFiles, editing.existingImages.length);
        if (errors.length > 0) throw new Error(errors[0]);
        const uploaded = await uploadImages(editing.newFiles, 'homes', slug);
        allImages = [...allImages, ...uploaded];
      }
      if (allImages.length === 0) {
        throw new Error('Please add at least one property image.');
      }

      const payload = {
        slug,
        title: editing.title.trim(),
        location: editing.location.trim(),
        price,
        property_type: editing.propertyType,
        description: editing.description.trim() || null,
        available: editing.available,
        images: allImages,
      };

      if (editing.id) {
        const { error } = await supabase.from('properties').update(payload).eq('id', editing.id);
        if (error) throw error;
        notifySuccess('Property saved', `"${payload.title}" was updated successfully.`);
      } else {
        const { error } = await supabase.from('properties').insert(payload);
        if (error) throw error;
        notifySuccess('Property listed', `"${payload.title}" is now live on Homes.`);
      }

      setEditing(null);
      await loadProperties();
    } catch (err) {
      notifyError('Could not save the property', err.message || 'Please check the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (row) => {
    const { error } = await supabase
      .from('properties')
      .update({ available: !row.available })
      .eq('id', row.id);
    if (error) {
      notifyError('Could not update availability', 'Please try again in a moment.');
    } else {
      notifySuccess(
        !row.available ? 'Property available' : 'Property unavailable',
        `"${row.title}" is ${row.available ? 'now hidden from Homes' : 'now shown on Homes'}.`
      );
      await loadProperties();
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Permanently delete "${row.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('properties').delete().eq('id', row.id);
    if (error) {
      notifyError('Could not delete the property', 'Please try again in a moment.');
    } else {
      notifySuccess('Property deleted', `"${row.title}" has been removed.`);
      await loadProperties();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">Properties</h1>
          <p className="mt-0.5 text-[13px] text-ink/50">Listings shown on Dr. Apple Homes.</p>
        </div>
        <button
          onClick={() => setEditing({ ...EMPTY_FORM })}
          className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Plus size={16} /> Add property
        </button>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-5 w-5 animate-spin360 rounded-full border-2 border-ink/15 border-t-ink/70" />
          </div>
        ) : properties.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-ink/50">No properties yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-black/5 text-ink/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Property</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Availability</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {properties.map((p) => (
                  <tr key={p.id} className="hover:bg-black/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] && (
                          <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <div className="font-medium text-ink">{p.title}</div>
                          <div className="text-ink/45">{p.location}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/70">{p.property_type}</td>
                    <td className="px-4 py-3 font-semibold text-ink">{formatNaira(Number(p.price))}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleAvailability(p)}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                          p.available
                            ? 'bg-green-50 text-green-600 hover:bg-green-100'
                            : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                        }`}
                      >
                        <Power size={12} />
                        {p.available ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditing({
                            id: p.id,
                            slug: p.slug,
                            title: p.title,
                            location: p.location,
                            price: String(p.price),
                            propertyType: p.property_type,
                            description: p.description ?? '',
                            available: p.available,
                            existingImages: p.images ?? [],
                            newFiles: [],
                          })}
                          className="rounded-lg p-1.5 text-ink/60 hover:bg-black/5 hover:text-ink"
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="rounded-lg p-1.5 text-ink/60 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <PropertyForm
          form={editing}
          setForm={setEditing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
          saving={saving}
        />
      )}
    </div>
  );
}

function PropertyForm({ form, setForm, onSave, onClose, saving }) {
  const { notifyError } = useNotify();
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const addFiles = (fileList) => {
    const files = Array.from(fileList);
    const room = MAX_IMAGES - (form.existingImages.length + form.newFiles.length);
    if (files.length > room) {
      return `You can have ${MAX_IMAGES} images at most. Only ${room} more can be added.`;
    }
    const errors = validateFiles(files, form.existingImages.length + form.newFiles.length);
    if (errors.length > 0) return errors[0];
    update({ newFiles: [...form.newFiles, ...files] });
    return null;
  };

  const allImages = [
    ...form.existingImages.map((url) => ({ url, isNew: false })),
    ...form.newFiles.map((f) => ({ url: URL.createObjectURL(f), isNew: true, file: f })),
  ];

  const moveImage = (idx, dir) => {
    const existing = [...form.existingImages];
    const newFiles = [...form.newFiles];
    const flat = [
      ...existing.map((url) => ({ url, isNew: false })),
      ...newFiles.map((file) => ({ file, isNew: true })),
    ];
    const target = idx + dir;
    if (target < 0 || target >= flat.length) return;
    [flat[idx], flat[target]] = [flat[target], flat[idx]];
    update({
      existingImages: flat.filter((x) => !x.isNew).map((x) => x.url),
      newFiles: flat.filter((x) => x.isNew).map((x) => x.file),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">
            {form.id ? 'Edit property' : 'Add property'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink/50 hover:bg-black/5" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <Field label="Title">
            <input
              type="text"
              value={form.title}
              onChange={(e) => update({ title: e.target.value, ...(form.id ? {} : { slug: slugify(e.target.value) }) })}
              className="form-input"
              placeholder="e.g. 3 Bedroom Duplex, Farm Center"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Location">
              <input
                type="text"
                value={form.location}
                onChange={(e) => update({ location: e.target.value })}
                className="form-input"
                placeholder="e.g. Farm Center, Kano"
              />
            </Field>
            <Field label="Price (₦)">
              <input
                type="number"
                value={form.price}
                onChange={(e) => update({ price: e.target.value })}
                className="form-input"
                placeholder="0"
                min="0"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Property type">
              <select
                value={form.propertyType}
                onChange={(e) => update({ propertyType: e.target.value })}
                className="form-input"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Availability">
              <select
                value={form.available ? 'yes' : 'no'}
                onChange={(e) => update({ available: e.target.value === 'yes' })}
                className="form-input"
              >
                <option value="yes">Available</option>
                <option value="no">Unavailable</option>
              </select>
            </Field>
          </div>

          <Field label="Slug (URL)">
            <input
              type="text"
              value={form.slug}
              onChange={(e) => update({ slug: e.target.value })}
              className="form-input"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              className="form-input"
              rows={4}
              placeholder="Describe the property, rooms, and amenities..."
            />
          </Field>

          <Field label={`Images (first is the cover) — ${allImages.length}/${MAX_IMAGES}`}>
            <ImageGrid form={form} setForm={setForm} allImages={allImages} addFiles={addFiles} moveImage={moveImage} notifyImageError={(msg) => notifyError('Image not added', msg)} />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-full px-5 py-2 text-[13px] font-medium text-ink/70 hover:bg-black/5">
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="rounded-full bg-accent px-5 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? 'Saving...' : form.id ? 'Save changes' : 'List property'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ImageGrid({ form, setForm, allImages, addFiles, moveImage, notifyImageError }) {
  const [error, setError] = useState(null);

  const handleFiles = (e) => {
    const message = addFiles(e.target.files);
    if (message) {
      setError(message);
      notifyImageError(message);
    } else {
      setError(null);
    }
    e.target.value = '';
  };

  const removeImage = (idx) => {
    if (idx < form.existingImages.length) {
      setForm((f) => ({ ...f, existingImages: f.existingImages.filter((_, i) => i !== idx) }));
    } else {
      const ni = idx - form.existingImages.length;
      setForm((f) => ({ ...f, newFiles: f.newFiles.filter((_, i) => i !== ni) }));
    }
  };

  return (
    <div className="space-y-2">
      {allImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {allImages.map((img, i) => (
            <div key={`${img.url}-${i}`} className="group relative overflow-hidden rounded-xl bg-[#f5f5f7]">
              <img src={img.url} alt="" className="aspect-square w-full object-cover" />
              {i === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">
                  Main
                </span>
              )}
              <div className="absolute inset-x-1 bottom-1 flex items-center justify-between opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => moveImage(i, -1)}
                  disabled={i === 0}
                  className="rounded-full bg-white/90 p-1 text-ink shadow disabled:opacity-30"
                  aria-label="Move left"
                >
                  <ArrowLeft size={12} />
                </button>
                <button
                  onClick={() => removeImage(i)}
                  className="rounded-full bg-white/90 p-1 text-red-600 shadow"
                  aria-label="Remove image"
                >
                  <Trash2 size={12} />
                </button>
                <button
                  onClick={() => moveImage(i, 1)}
                  disabled={i === allImages.length - 1}
                  className="rounded-full bg-white/90 p-1 text-ink shadow disabled:opacity-30"
                  aria-label="Move right"
                >
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {allImages.length < MAX_IMAGES && (
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/10 py-3 text-[13px] font-medium text-ink/60 transition-colors hover:border-accent hover:text-accent">
          <Upload size={15} />
          Add images
          <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
        </label>
      )}

      {error && <p className="text-[12px] text-red-600">{error}</p>}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-ink/60">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
