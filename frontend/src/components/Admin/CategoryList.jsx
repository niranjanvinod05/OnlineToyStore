import React, { useState, useEffect } from 'react';
import { Trash2, Plus } from 'lucide-react';

const CategoryList = ({ staffView = false }) => {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });

    const fetchCategories = () => {
        const url = staffView ? '/api/staff/categories' : '/api/admin/categories';
        fetch(url)
            .then(res => res.json())
            .then(data => setCategories(data));
    };

    useEffect(() => {
        fetchCategories();
    }, [staffView]);

    const handleAdd = (e) => {
        e.preventDefault();
        const url = staffView ? '/api/staff/categories' : '/api/admin/categories';
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCategory)
        }).then(res => {
            if (res.ok) {
                setNewCategory({ name: '', description: '' });
                fetchCategories();
            } else {
                alert('Failed to add category (Exists?)');
            }
        });
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this category?')) {
            const url = staffView ? `/api/staff/categories/${id}` : `/api/admin/categories/${id}`;
            fetch(url, { method: 'DELETE' })
                .then(res => {
                    if (res.ok) fetchCategories();
                });
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                <h3>Add Category</h3>
                <form onSubmit={handleAdd} style={{ display: 'grid', gap: '1rem' }}>
                    <input type="text" placeholder="Category Name" required value={newCategory.name} onChange={e => setNewCategory({ ...newCategory, name: e.target.value })} />
                    <textarea placeholder="Description" value={newCategory.description} onChange={e => setNewCategory({ ...newCategory, description: e.target.value })} style={{ minHeight: '80px', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)' }} />
                    <button type="submit" className="btn-buy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <Plus size={16} /> Add
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                <h3>Categories</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                    {categories.map(c => (
                        <div key={c.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', position: 'relative' }}>
                            <h4 style={{ margin: '0 0 5px 0' }}>{c.name}</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{c.description || 'No description'}</p>
                            <button onClick={() => handleDelete(c.id)} style={{ position: 'absolute', top: '10px', right: '10px', color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CategoryList;
