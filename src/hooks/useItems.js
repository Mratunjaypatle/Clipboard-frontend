import { useState, useEffect, useCallback } from 'react';
import { fetchItems, createItem, updateItem, deleteItem } from '../api/items';

export const useItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchItems(search, filterType);
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  }, [search, filterType]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const addItem = async (formData) => {
    const newItem = await createItem(formData);
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  };

  const editItem = async (id, data) => {
    const updated = await updateItem(id, data);
    setItems((prev) => prev.map((it) => (it._id === id ? updated : it)));
    return updated;
  };

  const removeItem = async (id) => {
    await deleteItem(id);
    setItems((prev) => prev.filter((it) => it._id !== id));
  };

  return {
    items,
    loading,
    error,
    search,
    setSearch,
    filterType,
    setFilterType,
    addItem,
    editItem,
    removeItem,
    refresh: loadItems,
  };
};
