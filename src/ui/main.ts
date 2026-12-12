// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();
  for (const item of current) {
    const li = document.createElement("li");
    const text = document.createElement("span");

    if (item.status === "available") {
      text.textContent = `${item.name} · ว่าง`;
    } else {
      const borrower = item.borrowedBy === undefined ? "ไม่ทราบผู้ยืม" : item.borrowedBy;
      text.textContent = `${item.name} · ${borrower}ยืม`;
    }
    li.append(text);

    const action = document.createElement("button");
    action.type = "button";
    action.dataset.id = String(item.id);
    if (item.status === "available") {
      action.dataset.action = "borrow";
      action.textContent = "ยืม";
    } else {
      action.dataset.action = "return";
      action.textContent = "คืน";
    }
    li.append(action);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "remove";
    remove.dataset.id = String(item.id);
    remove.textContent = "ลบ";
    li.append(remove);

    list.append(li);
  }
};

// ---------- CP6 event ----------
// ฟอร์มเพิ่ม:
//   form.addEventListener("submit", (event) => { ... })
//   event.preventDefault() ก่อน ไม่อย่างนั้นหน้ารีโหลดและ state หาย
//   items = addItem(items, input.value) → saveItems(items) → render(items) → ล้างช่องกรอก
//
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  if (!(event.target instanceof HTMLButtonElement)) return;

  try {
    const id = Number(event.target.dataset.id);
    switch (event.target.dataset.action) {
      case "borrow":
        items = borrowItem(items, id, USER_ID);
        break;
      case "return":
        items = returnItem(items, id);
        break;
      case "remove":
        items = removeItem(items, id);
        break;
      default:
        return;
    }
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
