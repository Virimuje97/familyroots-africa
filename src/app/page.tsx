"use client";

import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Header } from "@/components/Header";
import { FamilyTree } from "@/components/FamilyTree";
import { ProfilePanel } from "@/components/ProfilePanel";
import { MessagesView } from "@/components/MessagesView";
import { PhotosView } from "@/components/PhotosView";
import { StoriesView } from "@/components/StoriesView";
import { useFamilyStore } from "@/lib/useFamilyStore";
import { generationCount } from "@/lib/relationships";
import { ViewKey } from "@/lib/types";

export default function Home() {
  const store = useFamilyStore();
  const [view, setView] = useState<ViewKey>("tree");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [messageAnchor, setMessageAnchor] = useState<string | null>(null);
  const [photoAnchor, setPhotoAnchor] = useState<string | null>(null);
  const [storyAnchor, setStoryAnchor] = useState<string | null>(null);

  const matchIds = useMemo(() => {
    if (!query.trim()) return null;
    return new Set(
      store.people.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).map((p) => p.id)
    );
  }, [query, store.people]);

  const selected = selectedId ? store.byId[selectedId] ?? null : null;
  const generations = useMemo(
    () => generationCount(store.people, store.relationships),
    [store.people, store.relationships]
  );

  if (!store.loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-muted">
        Loading your family tree…
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden rounded-xl bg-bg text-ink">
      <Header
        view={view}
        onViewChange={setView}
        query={query}
        onQueryChange={setQuery}
        memberCount={store.people.length}
        generationCount={generations}
        profile={store.profile}
        profiles={store.profiles}
        onProfileChange={store.setProfileId}
      />

      {view === "tree" && (
        <>
          {store.people.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Users size={28} className="mx-auto mb-3 text-gold" />
              <h2 className="mb-2 font-display text-2xl text-green">Preserve your family&apos;s history, forever.</h2>
              <p className="text-sm text-muted">Add your first family member to get started.</p>
            </div>
          ) : (
            <FamilyTree
              rootIds={store.roots}
              byId={store.byId}
              relationships={store.relationships}
              profile={store.profile}
              selectedId={selectedId}
              matchIds={matchIds}
              onSelect={(id) => {
                setSelectedId(id);
                setView("tree");
              }}
            />
          )}

          <ProfilePanel
            selected={selected}
            byId={store.byId}
            relationships={store.relationships}
            profile={store.profile}
            onClose={() => setSelectedId(null)}
            onAddRelative={(mode, sourceId, data) => {
              const id = store.addRelative(mode, sourceId, data);
              setSelectedId(id);
              return id;
            }}
            onMessageBranch={(personId) => {
              setMessageAnchor(personId);
              setView("messages");
            }}
            onAddPhotoFor={(personId) => {
              setPhotoAnchor(personId);
              setView("photos");
            }}
            onAddStoryFor={(personId) => {
              setStoryAnchor(personId);
              setView("stories");
            }}
          />
        </>
      )}

      {view === "messages" && (
        <MessagesView
          key={messageAnchor ?? "default"}
          people={store.people}
          byId={store.byId}
          profile={store.profile}
          messages={store.messages}
          traitOptions={store.traitOptions}
          resolveRecipients={store.resolveRecipients}
          onSend={store.sendMessage}
          presetAnchorId={messageAnchor}
        />
      )}

      {view === "photos" && (
        <PhotosView
          key={photoAnchor ?? "default"}
          people={store.people}
          onAddPhoto={store.addPhoto}
          onDeletePhoto={store.deletePhoto}
          presetPersonId={photoAnchor}
        />
      )}

      {view === "stories" && (
        <StoriesView
          key={storyAnchor ?? "default"}
          people={store.people}
          byId={store.byId}
          stories={store.stories}
          onAddStory={store.addStory}
          onDeleteStory={store.deleteStory}
          presetPersonId={storyAnchor}
        />
      )}
    </div>
  );
}
