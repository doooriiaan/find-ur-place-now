"use client";

import { FormEvent, useState } from "react";
import { MapPin, ScanLine, Search, SlidersHorizontal, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [guests, setGuests] = useState("2");
  const [experience, setExperience] = useState("any");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (guests) params.set("guests", guests);
    if (experience === "tour") params.set("tour", "true");
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <form className={`search-bar ${compact ? "compact" : ""}`} onSubmit={submit}>
      <label className="search-field"><MapPin size={17} /><span><small>Where</small><input value={location} onChange={event => setLocation(event.target.value)} placeholder="Search by location" /></span></label>
      <label className="search-field"><ScanLine size={17} /><span><small>Experience</small><select value={experience} onChange={event => setExperience(event.target.value)}><option value="any">Any stay</option><option value="tour">360° walkthrough</option></select></span></label>
      <label className="search-field"><UsersRound size={17} /><span><small>Guests</small><select value={guests} onChange={event => setGuests(event.target.value)}><option value="1">1 guest</option><option value="2">2 guests</option><option value="4">4 guests</option><option value="6">6 guests</option><option value="8">8 guests</option></select></span></label>
      <button className="search-submit" type="submit"><Search size={19} /><span>Search</span></button>
      <button className="filter-submit" type="button" aria-label="More filters" onClick={() => router.push("/properties?tour=true")}><SlidersHorizontal size={18} /></button>
    </form>
  );
}
