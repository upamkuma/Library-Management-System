import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiSave, FiX } from 'react-icons/fi';

const BookForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '', author: '', genre: '', ISBN: '',
    availableCopies: '', totalCopies: '', description: ''
  });
  const [coverImage, setCoverImage] = useState(null);
  const [previewLine, setPreviewLine] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      const fetchBook = async () => {
        try {
          const { data } = await api.get(`/books/${id}`);
          const b = data.book;
          setForm({
            title: b.title, author: b.author, genre: b.genre, ISBN: b.ISBN,
            availableCopies: b.availableCopies, totalCopies: b.totalCopies, description: b.description || ''
          });
          if (b.coverImage) setPreviewLine(`http://localhost:5000${b.coverImage}`);
        } catch (err) {
          toast.error('Failed to load book config');
          navigate('/books');
        } finally {
          setFetching(false);
        }
      };
      fetchBook();
    }
  }, [id, navigate, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setPreviewLine(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    Object.keys(form).forEach(key => formData.append(key, form[key]));
    if (coverImage) formData.append('coverImage', coverImage);

    try {
      if (isEdit) {
        await api.put(`/books/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Book updated successfully');
      } else {
        await api.post('/books', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Book added successfully');
      }
      navigate('/books');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loader" style={{ margin: '100px auto' }} />;

  return (
    <div className="page-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>{isEdit ? 'Edit Book' : 'Add New Book'}</h1>
        <button onClick={() => navigate('/books')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiX /> Cancel
        </button>
      </div>

      <div className="glass-card" style={{ padding: '32px', maxWidth: '800px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Image Upload */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: 'var(--text-secondary)' }}>Book Cover</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: '100px', height: '140px', border: '2px dashed var(--border)', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                overflow: 'hidden', background: 'rgba(255,255,255,0.02)', position: 'relative'
              }}
            >
              {previewLine ? (
                <img src={previewLine} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <FiUploadCloud size={24} color="var(--text-secondary)" />
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Title *</label>
              <input required className="input-field" name="title" value={form.title} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Author *</label>
              <input required className="input-field" name="author" value={form.author} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Genre *</label>
              <input required className="input-field" name="genre" value={form.genre} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>ISBN *</label>
              <input required className="input-field" name="ISBN" value={form.ISBN} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Total Copies *</label>
              <input required type="number" min="1" className="input-field" name="totalCopies" value={form.totalCopies} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Available Copies *</label>
              <input required type="number" min="0" className="input-field" name="availableCopies" value={form.availableCopies} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>Description</label>
            <textarea
              className="input-field"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              style={{ resize: 'vertical' }}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiSave /> {loading ? 'Saving...' : isEdit ? 'Update Book' : 'Save Book'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookForm;
