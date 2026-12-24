"use client";

import React from "react";
import Select from "react-select";

const styles = {
  control: (base, state) => ({
    ...base,
    minHeight: 38,
    borderRadius: 7,
    fontSize: 14,
    borderColor: state.isFocused ? "#36565f" : "#e5e7eb",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(54,86,95,0.13)" : "none",
    backgroundColor: state.isDisabled ? "#e9ecef" : "#fff",
    "&:hover": { borderColor: "#36565f" },
  }),
  menu: (base) => ({ ...base, zIndex: 50, fontSize: 14 }),
  option: (base, state) => ({
    ...base,
    cursor: "pointer",
    backgroundColor: state.isSelected ? "#36565f" : state.isFocused ? "#e6eeef" : "#fff",
    color: state.isSelected ? "#fff" : "#1a1a1a",
  }),
};

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  disabled = false,
}) {
  const instanceId = React.useId();
  const selected = options.find((o) => String(o.value) === String(value)) ?? null;

  return (
    <div style={{ width: "100%" }}>
      <Select
        instanceId={instanceId}
        options={options}
        value={selected}
        onChange={(opt) => onChange(opt ? opt.value : "")}
        isDisabled={disabled}
        isSearchable
        placeholder={placeholder}
        noOptionsMessage={() => "No results found"}
        menuPlacement="auto"
        styles={styles}
      />
    </div>
  );
}