import { useEffect, useState } from "react";

const emptyForm = { name: "", petType: "Dog", owner: "", imageUrl: "", nextVisit: "" };
const petTypes = ["Dog", "Cat", "Bird", "Rabbit", "Fish"];

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  async function loadItems() {
    const res = await fetch("/api/items");
    setItems(await res.json());
  }

  useEffect(() => { loadItems(); }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function openDatePicker(event) {
    event.currentTarget.showPicker?.();
  }

  async function saveItem(event) {
    event.preventDefault();
    await fetch(editingId ? `/api/items/${editingId}` : "/api/items", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setForm(emptyForm);
    setEditingId(null);
    loadItems();
  }

  function editItem(item) {
    setForm({ name: item.name, petType: item.petType, owner: item.owner, imageUrl: item.imageUrl, nextVisit: item.nextVisit });
    setEditingId(item._id);
  }

  async function deleteItem(id) {
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    loadItems();
  }

  return (
    <main className="app">
      <section className="form-panel">
        <h1>Pet Care</h1>
        <form onSubmit={saveItem}>
          <input name="name" value={form.name} onChange={updateField} placeholder="Pet name" required />
          <select name="petType" value={form.petType} onChange={updateField}>{petTypes.map((type) => <option key={type}>{type}</option>)}</select>
          <input name="owner" value={form.owner} onChange={updateField} placeholder="Owner name" required />
          <input name="imageUrl" value={form.imageUrl} onChange={updateField} placeholder="Image link" type="url" required />
          <input className="date-input" name="nextVisit" value={form.nextVisit} onChange={updateField} onClick={openDatePicker} type="date" required />
          <button>{editingId ? "Update Pet" : "Add Pet"}</button>
        </form>
      </section>
      <section className="list">
        {items.map((item) => (
          <article key={item._id}>
            <img src={item.imageUrl} alt={item.name} />
            <div>
              <h2>{item.name}</h2>
              <p>{item.petType} cared by {item.owner}</p>
              <span>Next visit: {item.nextVisit}</span>
              <div>
                <button onClick={() => editItem(item)}>Edit</button>
                <button className="danger" onClick={() => deleteItem(item._id)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
