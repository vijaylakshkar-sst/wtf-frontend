"use client";

import { useMemo, useState } from "react";
import { EditIcon, FlagIcon, PlusIcon, TrashIcon, XIcon } from "@/components/icons";
import { createDisplayHomeSteps } from "@/components/builder/display-homes/create/workflow-data";
import { StepShell } from "@/components/builder/display-homes/create/step-shell";

type RoomItem = { id: string; name: string; details: string; floor: string };
type ModalState = { mode: "add" } | { mode: "edit" | "delete"; roomId: string };
const roomFloors = ["Ground floor", "First floor"] as const;

export function RoomsStep() {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftDetails, setDraftDetails] = useState("");
  const [draftFloor, setDraftFloor] = useState<string>(roomFloors[0]);
  const currentRoom = modal && modal.mode !== "add" ? rooms.find((room) => room.id === modal.roomId) ?? null : null;
  const groupedRooms = useMemo(() => roomFloors.map((floor) => ({ floor, rooms: rooms.filter((room) => room.floor === floor) })), [rooms]);

  const closeModal = () => {
    setModal(null);
    setDraftName("");
    setDraftDetails("");
    setDraftFloor(roomFloors[0]);
  };

  const openAddModal = () => {
    setDraftName("");
    setDraftDetails("");
    setDraftFloor(roomFloors[0]);
    setModal({ mode: "add" });
  };

  const openEditModal = (room: RoomItem) => {
    setDraftName(room.name);
    setDraftDetails(room.details);
    setDraftFloor(room.floor);
    setModal({ mode: "edit", roomId: room.id });
  };

  const saveRoom = () => {
    const name = draftName.trim();
    if (!name) return;
    if (modal?.mode === "edit" && currentRoom) {
      setRooms((existing) => existing.map((room) => room.id === currentRoom.id ? { ...room, name, details: draftDetails.trim(), floor: draftFloor } : room));
    } else if (modal?.mode === "add") {
      setRooms((existing) => [...existing, { id: crypto.randomUUID(), name, details: draftDetails.trim(), floor: draftFloor }]);
    }
    closeModal();
  };

  const deleteRoom = () => {
    if (currentRoom) setRooms((existing) => existing.filter((room) => room.id !== currentRoom.id));
    closeModal();
  };

  return (
    <>
      <StepShell step={createDisplayHomeSteps[3]}>
        <div className="create-home-floor-review">
          <div className="create-home-ai-callout create-home-floor-review-callout">
            <FlagIcon size={20} />
            <div>
              <strong>Room list</strong>
              <p>Room detection is not available yet. Add rooms from your floor plan manually; no sample rooms or confidence scores are shown.</p>
            </div>
          </div>

          <div className="create-home-floor-review-summary">
            {groupedRooms.map(({ floor, rooms: floorRooms }) => (
              <article key={floor}><span>{floor}</span><strong>{floorRooms.length} rooms</strong><small>Manually entered</small></article>
            ))}
          </div>

          <div className="create-home-floor-review-grid">
            {groupedRooms.map(({ floor, rooms: floorRooms }) => (
              <section className="create-home-floor-review-panel" key={floor}>
                <header><div><span className="create-home-floor-plan-eyebrow">{floor}</span><h3>{floor} rooms</h3><p>{floorRooms.length ? "Rooms entered for this floor." : "No rooms added for this floor."}</p></div></header>
                <div className="create-home-floor-review-list">
                  {floorRooms.map((room) => (
                    <article key={room.id}>
                      <span><FlagIcon size={20} /></span>
                      <div><strong>{room.name}</strong><p>{room.details || "No details provided"}</p></div>
                      <button aria-label={`Edit ${room.name}`} onClick={() => openEditModal(room)} type="button"><EditIcon size={15} /></button>
                      <button aria-label={`Delete ${room.name}`} className="danger" onClick={() => setModal({ mode: "delete", roomId: room.id })} type="button"><TrashIcon size={15} /></button>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <button className="create-home-add-room" onClick={openAddModal} type="button"><PlusIcon size={15} /> Add room manually</button>
        </div>
      </StepShell>

      {modal && modal.mode !== "delete" ? (
        <div className="staff-modal-overlay" onClick={closeModal} role="presentation">
          <section aria-labelledby="rooms-modal-title" aria-modal="true" className="staff-modal" onClick={(event) => event.stopPropagation()} role="dialog">
            <header>
              <span><EditIcon size={22} /></span>
              <div><h2 id="rooms-modal-title">{modal.mode === "add" ? "Add room" : `Edit ${currentRoom?.name ?? "room"}`}</h2><p>Enter room information from the uploaded floor plan.</p></div>
              <button aria-label="Close room modal" onClick={closeModal} type="button"><XIcon size={22} /></button>
            </header>
            <div className="staff-modal-form">
              <label><span>Room name</span><div><input autoFocus onChange={(event) => setDraftName(event.target.value)} placeholder="Enter room name" value={draftName} /></div></label>
              <label><span>Floor</span><div><select onChange={(event) => setDraftFloor(event.target.value)} value={draftFloor}>{roomFloors.map((floor) => <option key={floor}>{floor}</option>)}</select></div></label>
              <label className="wide"><span>Room details (optional)</span><div><input onChange={(event) => setDraftDetails(event.target.value)} placeholder="Room details" value={draftDetails} /></div></label>
            </div>
            <footer><button onClick={closeModal} type="button">Cancel</button><button className="primary" disabled={!draftName.trim()} onClick={saveRoom} type="button">Save room</button></footer>
          </section>
        </div>
      ) : null}

      {modal?.mode === "delete" && currentRoom ? (
        <div className="staff-modal-overlay" onClick={closeModal} role="presentation">
          <section aria-labelledby="delete-room-title" aria-modal="true" className="staff-modal" onClick={(event) => event.stopPropagation()} role="dialog">
            <header><span><TrashIcon size={20} /></span><div><h2 id="delete-room-title">Delete room</h2><p>Remove <strong>{currentRoom.name}</strong> from this unsaved room list?</p></div><button aria-label="Close delete dialog" onClick={closeModal} type="button"><XIcon size={22} /></button></header>
            <div className="staff-modal-form"><p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>This only removes the room from the current browser step.</p></div>
            <footer><button onClick={closeModal} type="button">Cancel</button><button className="primary" onClick={deleteRoom} type="button">Delete room</button></footer>
          </section>
        </div>
      ) : null}
    </>
  );
}
