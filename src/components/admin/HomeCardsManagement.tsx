import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  doc,
  serverTimestamp,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  HOME_CARD_ICONS,
  HOME_CARD_COLORS,
  HOME_CARD_LIMITS,
  getHomeCardIcon,
  getHomeCardColorClass,
  isValidHttpUrl,
} from '../../lib/homeCardConfig';
import { Plus, Trash2, Edit, Save, X, Loader2, ExternalLink, LayoutGrid } from 'lucide-react';
import { cn } from '../../lib/utils';

interface HomeCardRecord {
  id: string;
  title: string;
  url: string;
  icon: string;
  color: string;
  authorUid: string;
  createdAt?: any;
  updatedAt?: any;
}

const COLLECTION_NAME = 'home_cards';
const ICON_KEYS = Object.keys(HOME_CARD_ICONS);

export function HomeCardsManagement() {
  const [cards, setCards] = useState<HomeCardRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    url: '',
    icon: 'Globe',
    color: 'text-ip-red',
  });

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      setCards(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HomeCardRecord, 'id'>) })));
    } catch (err) {
      setErrorMsg('Failed to load custom home page cards.');
      handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      url: '',
      icon: 'Globe',
      color: 'text-ip-red',
    });
    setEditingId(null);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const title = formData.title.trim();
    const url = formData.url.trim();
    const icon = formData.icon;
    const color = formData.color;

    if (!title || title.length > HOME_CARD_LIMITS.TITLE_MAX) {
      setErrorMsg(`Card title is required (max ${HOME_CARD_LIMITS.TITLE_MAX} characters).`);
      return;
    }
    if (!url || url.length > HOME_CARD_LIMITS.URL_MAX || !isValidHttpUrl(url)) {
      setErrorMsg('Please enter a valid URL starting with https:// or http://');
      return;
    }
    if (!HOME_CARD_ICONS[icon]) {
      setErrorMsg('Please select a valid icon.');
      return;
    }
    if (!HOME_CARD_COLORS.some((c) => c.id === color)) {
      setErrorMsg('Please select a valid color.');
      return;
    }

    const uid = auth.currentUser?.uid;
    if (!uid) {
      setErrorMsg('You must be signed in as admin to save home page cards.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const payload = {
          title,
          url,
          icon,
          color,
          updatedAt: serverTimestamp(),
        };
        try {
          await updateDoc(doc(db, COLLECTION_NAME, editingId), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `${COLLECTION_NAME}/${editingId}`);
        }
        setSuccessMsg('Home page card updated successfully.');
      } else {
        const payload = {
          title,
          url,
          icon,
          color,
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
          await addDoc(collection(db, COLLECTION_NAME), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, COLLECTION_NAME);
        }
        setSuccessMsg('Home page card added successfully.');
      }
      resetForm();
      await fetchCards();
    } catch {
      setErrorMsg('Could not save home page card. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (card: HomeCardRecord) => {
    setEditingId(card.id);
    setFormData({
      title: card.title,
      url: card.url,
      icon: HOME_CARD_ICONS[card.icon] ? card.icon : 'Globe',
      color: HOME_CARD_COLORS.some((c) => c.id === card.color) ? card.color : 'text-ip-red',
    });
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      setCards((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setSuccessMsg('Home page card deleted.');
    } catch (err) {
      setErrorMsg('Failed to delete card.');
      handleFirestoreError(err, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
    }
  };

  const PreviewIcon = getHomeCardIcon(formData.icon);
  const previewColorClass = getHomeCardColorClass(formData.color);

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-[#8B0000] uppercase">Home Page Cards</h2>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
            Add, edit, or remove custom shortcut cards displayed on the home page
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 h-fit space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[#D8232A] uppercase tracking-widest text-xs">
              {editingId ? 'Edit Home Card' : 'Add New Home Card'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-gray-400 hover:text-gray-700 flex items-center gap-1 cursor-pointer"
              >
                <X size={14} />
                Cancel
              </button>
            )}
          </div>

          {/* Live Preview */}
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-5 flex flex-col items-center justify-center gap-2">
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">
              Live Card Preview
            </span>
            <div className="flex flex-col items-center text-center gap-2.5">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center">
                <PreviewIcon className={cn('w-6 h-6 md:w-8 md:h-8', previewColorClass)} />
              </div>
              <span className="text-[11px] md:text-xs font-bold text-gray-700 leading-tight max-w-[140px] truncate">
                {formData.title.trim() || 'Card Title'}
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-[#D8232A] text-xs font-bold rounded-xl px-4 py-3">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl px-4 py-3">
              {successMsg}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Card Title *
            </label>
            <input
              required
              maxLength={HOME_CARD_LIMITS.TITLE_MAX}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none text-sm text-gray-800 focus:ring-2 focus:ring-red-500"
              placeholder="e.g. Track Parcel"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Website URL *
            </label>
            <input
              required
              type="url"
              maxLength={HOME_CARD_LIMITS.URL_MAX}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none text-sm text-gray-800 focus:ring-2 focus:ring-red-500"
              placeholder="https://example.gov.in/"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Select Icon
            </label>
            <div className="grid grid-cols-7 gap-2 max-h-40 overflow-y-auto p-1 bg-gray-50 rounded-xl border border-gray-200">
              {ICON_KEYS.map((key) => {
                const IconComp = HOME_CARD_ICONS[key].component;
                const isSelected = formData.icon === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: key })}
                    title={HOME_CARD_ICONS[key].label}
                    className={cn(
                      'p-2 rounded-lg flex items-center justify-center transition-all cursor-pointer',
                      isSelected
                        ? 'bg-[#D8232A] text-white shadow-sm'
                        : 'bg-white text-gray-600 hover:bg-red-50 hover:text-[#D8232A] border border-gray-100'
                    )}
                  >
                    <IconComp size={16} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Icon Color
            </label>
            <div className="flex flex-wrap gap-2">
              {HOME_CARD_COLORS.map((colorItem) => {
                const isSelected = formData.color === colorItem.id;
                return (
                  <button
                    key={colorItem.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: colorItem.id })}
                    title={colorItem.label}
                    aria-label={colorItem.label}
                    className={cn(
                      'w-8 h-8 rounded-full transition-all cursor-pointer flex items-center justify-center',
                      colorItem.swatchClass,
                      isSelected ? 'ring-2 ring-offset-2 ring-gray-800 scale-110' : 'opacity-80 hover:opacity-100'
                    )}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#D8232A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[#8B0000] disabled:opacity-50 transition-all shadow-xl shadow-red-500/10 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={20} />
            ) : editingId ? (
              <Save size={20} />
            ) : (
              <Plus size={20} />
            )}
            {saving ? 'Saving...' : editingId ? 'Update Card' : 'Add Card'}
          </button>
        </form>

        {/* Live Custom Cards List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-black text-gray-400 uppercase tracking-widest text-xs">
            Custom Home Cards ({cards.length})
          </h3>

          {loading ? (
            <div className="bg-white rounded-[2rem] p-12 flex justify-center border border-gray-100 shadow-sm">
              <Loader2 className="animate-spin text-[#D8232A]" size={32} />
            </div>
          ) : cards.length === 0 ? (
            <div className="bg-white rounded-[2rem] p-12 text-center text-gray-400 border border-gray-100 shadow-sm">
              <LayoutGrid className="mx-auto mb-3 opacity-40 text-gray-300" size={36} />
              <p className="text-sm font-bold uppercase tracking-wider">No Custom Cards Added Yet</p>
              <p className="text-xs mt-1 text-gray-400">
                Use the form on the left to add shortcut cards alongside the built-in home page cards.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
              {cards.map((card) => {
                const IconComp = getHomeCardIcon(card.icon);
                const colorClass = getHomeCardColorClass(card.color);
                const isConfirmingDelete = confirmDeleteId === card.id;

                return (
                  <div
                    key={card.id}
                    className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-red-100 transition-all"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center shrink-0">
                        <IconComp className={cn('w-6 h-6', colorClass)} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-800 truncate">{card.title}</p>
                        <a
                          href={card.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline flex items-center gap-1 truncate"
                        >
                          <span className="truncate">{card.url}</span>
                          <ExternalLink size={11} className="shrink-0" />
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 justify-end">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDelete(card.id)}
                            className="px-3 py-1.5 bg-[#D8232A] text-white text-xs font-bold rounded-lg hover:bg-[#8B0000] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(card)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit card"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(card.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete card"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-xs text-blue-800 leading-relaxed">
              <strong>Note:</strong> Custom cards added here appear automatically on the home page shortcut grid alongside the built-in portal cards.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
