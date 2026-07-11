"use client";

import { useRef, useState } from "react";
import { Camera, ImageIcon, Trash2 } from "lucide-react";
import { Person, PersonPhoto } from "@/lib/types";

interface Props {
  people: Person[];
  onAddPhoto: (personId: string, url: string, caption: string, year: string) => void;
  onDeletePhoto: (personId: string, photoId: string) => void;
  presetPersonId?: string | null;
}

export function PhotosView({ people, onAddPhoto, onDeletePhoto, presetPersonId }: Props) {
  const [personId, setPersonId] = useState(presetPersonId ?? people[0]?.id ?? "");
  const [caption, setCaption] = useState("");
  const [year, setYear] = useState("");
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPendingUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleAdd() {
    if (!personId || !pendingUrl) return;
    onAddPhoto(personId, pendingUrl, caption, year);
    setPendingUrl(null);
    setCaption("");
    setYear("");
    if (fileRef.current) fileRef.current.value = "";
  }

  const allPhotos: { photo: PersonPhoto; person: Person }[] = people
    .flatMap((p) => p.media.map((photo) => ({ photo, person: p })))
    .sort((a, b) => (b.photo.year ?? 0) - (a.photo.year ?? 0));

  return (
    <div className="flex flex-wrap gap-6 px-7 pb-12 pt-5">
      <div className="w-full max-w-[380px] flex-1 rounded-xl border border-line bg-surface p-[18px]">
        <h3 className="mb-3 font-display text-[17px]">Add a photo</h3>

        <select
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          value={personId}
          onChange={(e) => setPersonId(e.target.value)}
        >
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <label
          htmlFor="gallery-photo-input"
          className="mb-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-[#F1ECDD] p-3 text-[12.5px] text-green"
        >
          <Camera size={15} /> {pendingUrl ? "Photo ready — add details below" : "Choose a photo"}
        </label>
        <input
          ref={fileRef}
          id="gallery-photo-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />

        {pendingUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pendingUrl} alt="" className="mb-2 h-32 w-full rounded-lg object-cover" />
        )}

        <input
          className="mb-2 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          placeholder="Caption (optional)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        <input
          className="mb-3 w-full rounded-md border border-line px-2.5 py-2 text-[13px]"
          placeholder="Year (optional)"
          value={year}
          onChange={(e) => setYear(e.target.value.replace(/[^0-9]/g, ""))}
        />

        <button
          onClick={handleAdd}
          disabled={!personId || !pendingUrl}
          className="w-full rounded-md bg-green px-3.5 py-2 text-[13px] text-white disabled:opacity-40"
        >
          Add to gallery
        </button>
      </div>

      <div className="flex-1 basis-[420px]">
        {allPhotos.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">
            <ImageIcon size={20} className="mx-auto mb-2" />
            No photos yet — add one to start the family album.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {allPhotos.map(({ photo, person }) => (
              <div key={photo.id} className="group relative overflow-hidden rounded-xl border border-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={photo.caption || person.name} className="h-32 w-full object-cover" />
                <div className="p-2">
                  <div className="truncate text-[12px] font-semibold text-ink">{person.name}</div>
                  {photo.caption && <div className="truncate text-[11px] text-muted">{photo.caption}</div>}
                  {photo.year && <div className="text-[10.5px] text-muted">{photo.year}</div>}
                </div>
                <button
                  onClick={() => onDeletePhoto(person.id, photo.id)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100"
                  title="Remove photo"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
