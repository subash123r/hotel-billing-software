import { useEffect, useState } from 'react';
import { Check, Info, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { money } from '../utils/format';
import ConfirmDialog from './ConfirmDialog';

export default function MenuManagement() {
  const { menu, addItem, updateItem, deleteItem } = useApp();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [formError, setFormError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editError, setEditError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const filtered = menu.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()));

  const handleAdd = (e) => {
    e.preventDefault();
    const res = addItem(name, price);
    if (!res.ok) return setFormError(res.error);
    setNotice(`"${name.trim()}" added to the menu.`);
    setName('');
    setPrice('');
    setFormError('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditError('');
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const res = updateItem(editingId, editName, editPrice);
    if (!res.ok) return setEditError(res.error);
    setNotice('Item updated. Old bills keep their original prices.');
    setEditingId(null);
  };

  const confirmDelete = () => {
    deleteItem(toDelete.id);
    setNotice(`"${toDelete.name}" deleted. Past bills are not affected.`);
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <Info size={18} className="mt-0.5 shrink-0" />
        <p>New prices apply to future bills only. Bills that are already saved keep their original item names and prices.</p>
      </div>

      {/* Add item */}
      <form onSubmit={handleAdd} className="card p-5">
        <h2 className="mb-3 font-bold text-gray-900">Add new item</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_160px_auto]">
          <input
            className="input"
            placeholder="Item name (e.g. Vada)"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Item name"
          />
          <input
            className="input"
            placeholder="Price (₹)"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label="Price"
          />
          <button type="submit" className="btn-primary">
            <Plus size={16} /> Add item
          </button>
        </div>
        {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}
      </form>

      {notice && (
        <p role="status" className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white">
          {notice}
        </p>
      )}

      {/* List */}
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-bold text-gray-900">
            All items <span className="font-normal text-gray-400">({menu.length})</span>
          </h2>
          <div className="relative sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            {menu.length === 0 ? 'The menu is empty. Add your first item above.' : `No item matches "${search}".`}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filtered.map((item) =>
              editingId === item.id ? (
                <li key={item.id} className="bg-green-50/40 px-5 py-3">
                  <form onSubmit={handleUpdate} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px_auto]">
                    <input
                      className="input"
                      value={editName}
                      maxLength={40}
                      onChange={(e) => setEditName(e.target.value)}
                      aria-label="Edit item name"
                      autoFocus
                    />
                    <input
                      className="input"
                      value={editPrice}
                      inputMode="decimal"
                      onChange={(e) => setEditPrice(e.target.value)}
                      aria-label="Edit price"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="btn-primary">
                        <Check size={16} /> Save
                      </button>
                      <button type="button" className="btn-outline" onClick={() => setEditingId(null)}>
                        <X size={16} /> Cancel
                      </button>
                    </div>
                  </form>
                  {editError && <p role="alert" className="mt-2 text-sm text-red-600">{editError}</p>}
                </li>
              ) : (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-gray-50"
                >
                  <p className="min-w-0 truncate font-medium text-gray-900">{item.name}</p>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="mr-3 font-bold text-green-700">{money(item.price)}</span>
                    <button className="icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`}>
                      <Pencil size={16} />
                    </button>
                    <button
                      className="icon-btn hover:bg-red-50 hover:text-red-600"
                      onClick={() => setToDelete(item)}
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              )
            )}
          </ul>
        )}
      </section>

      {toDelete && (
        <ConfirmDialog
          title="Delete this item?"
          message={`"${toDelete.name}" will be removed from the menu. Saved bills that include it are not changed.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
