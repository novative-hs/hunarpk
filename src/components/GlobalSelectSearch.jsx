"use client";

import { useEffect } from "react";

/*
  App mein sirf EK baar lagayein (root layout / _app).
  Har native <select> par click karne se search box wali list khulegi.
  Kisi select ko chhorna ho to us par data-no-search likh dein.
*/
export default function GlobalSelectSearch() {
  useEffect(() => {
    let panel = null;
    let current = null;

    const close = (refocus) => {
      if (!panel) return;
      panel.remove();
      panel = null;
      if (refocus) current?.focus();
    };

    const eligible = (el) =>
      el instanceof HTMLSelectElement &&
      !el.disabled &&
      !el.multiple &&
      el.size <= 1 &&
      !el.hasAttribute("data-no-search");

    const choose = (select, value) => {
      // React ko change ka pata chale is liye native setter + event
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(select, value);
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      close(true);
    };

    const open = (select) => {
      close();
      current = select;
      const rect = select.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom;
      const up = below < 280 && rect.top > below;

      panel = document.createElement("div");
      panel.style.cssText =
        "position:fixed;z-index:99999;background:#fff;border:1px solid #e5e7eb;border-radius:7px;" +
        "box-shadow:0 4px 16px rgba(0,0,0,.15);padding:6px;font-size:14px;box-sizing:border-box;";
      panel.style.left = rect.left + "px";
      panel.style.width = Math.max(rect.width, 180) + "px";
      if (up) panel.style.bottom = window.innerHeight - rect.top + 4 + "px";
      else panel.style.top = rect.bottom + 4 + "px";

      const input = document.createElement("input");
      input.placeholder = "Search...";
      input.style.cssText =
        "width:100%;box-sizing:border-box;padding:7px 10px;border:1px solid #36565f;border-radius:6px;outline:none;color:#1a1a1a;background:#fff;";

      const list = document.createElement("div");
      list.style.cssText = "max-height:220px;overflow-y:auto;margin-top:6px;";

      let shown = [];
      let active = 0;

      const paint = () => {
        [...list.children].forEach((row, i) => {
          const selected = shown[i]?.value === select.value;
          row.style.background = i === active ? "#e6eeef" : selected ? "#36565f" : "#fff";
          row.style.color = i !== active && selected ? "#fff" : "#1a1a1a";
        });
        list.children[active]?.scrollIntoView({ block: "nearest" });
      };

      const render = () => {
        const q = input.value.trim().toLowerCase();
        shown = [...select.options].filter(
          (o) => !o.disabled && !o.hidden && o.text.toLowerCase().includes(q)
        );
        active = Math.max(0, shown.findIndex((o) => o.value === select.value));
        list.textContent = "";
        shown.forEach((o, i) => {
          const row = document.createElement("div");
          row.textContent = o.text;
          row.style.cssText = "padding:8px 10px;cursor:pointer;border-radius:5px;";
          row.onmouseenter = () => { active = i; paint(); };
          row.onclick = () => choose(select, o.value);
          list.appendChild(row);
        });
        if (!shown.length) list.textContent = "No results found";
        paint();
      };

      input.oninput = render;
      input.onkeydown = (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const step = e.key === "ArrowDown" ? 1 : -1;
          active = Math.min(shown.length - 1, Math.max(0, active + step));
          paint();
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (shown[active]) choose(select, shown[active].value);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        } else if (e.key === "Tab") {
          close(true);
        }
      };

      panel.append(input, list);
      // modal ke andar ho to usi mein lagao, warna modal focus cheen leta hai
      (select.closest('[role="dialog"]') || document.body).appendChild(panel);
      render();
      input.focus();
    };

    const onMouseDown = (e) => {
      if (panel?.contains(e.target)) return;
      if (eligible(e.target) && e.button === 0) {
        e.preventDefault();
        if (panel && current === e.target) close(true);
        else open(e.target);
      } else close();
    };
    const onKeyDown = (e) => {
      if (eligible(e.target) && ["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        open(e.target);
      }
    };
    const onScroll = (e) => { if (!panel?.contains(e.target)) close(); };
    const onResize = () => close();

    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      close();
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return null;
}