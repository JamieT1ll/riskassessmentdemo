"use client";

import { useRouter } from "next/navigation";
import { type ChangeEvent } from "react";

type ElementOption = {
  id: string;
  title: string;
};

export default function ElementSelector({
  elements,
  selectedId,
}: {
  elements: readonly ElementOption[];
  selectedId: string;
}) {
  const router = useRouter();

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    router.push(`/photos/${event.currentTarget.value}`);
  }

  return (
    <div className="element-selector">
      <label htmlFor="element-select">View another element</label>
      <select
        id="element-select"
        value={selectedId}
        onChange={handleChange}
      >
        {elements.map((element) => (
          <option key={element.id} value={element.id}>
            {element.title}
          </option>
        ))}
      </select>
    </div>
  );
}
