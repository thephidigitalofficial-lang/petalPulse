import { useState, useEffect, useCallback } from 'react';

export function useCrud(api) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAll();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const createItem = async (data) => {
    const item = await api.create(data);
    setItems(prev => [...prev, item]);
    return item;
  };

  const updateItem = async (id, data) => {
    const item = await api.update(id, data);
    setItems(prev => prev.map(i => i._id === id ? item : i));
    return item;
  };

  const removeItem = async (id) => {
    await api.remove(id);
    setItems(prev => prev.filter(i => i._id !== id));
  };

  return { items, loading, error, fetchAll, createItem, updateItem, removeItem };
}
