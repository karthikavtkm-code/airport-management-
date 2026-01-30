import React, { useState } from 'react';
import Modal from '../components/Modal';
import './ModalDemo.css';

const ModalDemo = () => {
    const [basicOpen, setBasicOpen] = useState(false);
    const [wideOpen, setWideOpen] = useState(false);
    const [longFormOpen, setLongFormOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [noCloseOpen, setNoCloseOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        zipCode: '',
        notes: ''
    });

    const handleFormChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="modal-demo-page">
            <div className="demo-header">
                <h1>✨ Enhanced Modal Component</h1>
                <p>Perfectly centered, accessible, and beautiful modals</p>
            </div>

            <div className="demo-grid">
                {/* Basic Modal */}
                <div className="demo-card">
                    <h3>Basic Modal</h3>
                    <p>Standard modal with title, content, and action buttons</p>
                    <button className="btn btn-primary" onClick={() => setBasicOpen(true)}>
                        Open Basic Modal
                    </button>
                </div>

                {/* Wide Modal */}
                <div className="demo-card">
                    <h3>Wide Modal</h3>
                    <p>Larger modal for detailed content (850px)</p>
                    <button className="btn btn-primary" onClick={() => setWideOpen(true)}>
                        Open Wide Modal
                    </button>
                </div>

                {/* Long Form Modal */}
                <div className="demo-card">
                    <h3>Sticky Footer</h3>
                    <p>Long form with sticky header and footer</p>
                    <button className="btn btn-primary" onClick={() => setLongFormOpen(true)}>
                        Open Long Form
                    </button>
                </div>

                {/* Confirmation Modal */}
                <div className="demo-card">
                    <h3>Confirmation Modal</h3>
                    <p>Simple confirmation dialog</p>
                    <button className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
                        Delete Item
                    </button>
                </div>

                {/* No Close Options */}
                <div className="demo-card">
                    <h3>Restricted Close</h3>
                    <p>Can only close via button or ESC key</p>
                    <button className="btn btn-primary" onClick={() => setNoCloseOpen(true)}>
                        Open Restricted
                    </button>
                </div>
            </div>

            {/* Feature Highlights */}
            <div className="features-section">
                <h2>✅ Key Features</h2>
                <div className="features-grid">
                    <div className="feature-item">
                        <div className="feature-icon">🎯</div>
                        <h4>Perfect Centering</h4>
                        <p>Flexbox centering ensures modal is always perfectly centered</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon">🔒</div>
                        <h4>No Layout Shift</h4>
                        <p>Intelligent scrollbar width calculation prevents content jump</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon">📌</div>
                        <h4>Sticky Elements</h4>
                        <p>Header and footer stay visible during scroll</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon">♿</div>
                        <h4>Accessible</h4>
                        <p>Full ARIA support, focus trap, keyboard navigation</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon">📱</div>
                        <h4>Mobile Ready</h4>
                        <p>Responsive design with stacked buttons on small screens</p>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon">⚡</div>
                        <h4>Smooth Animations</h4>
                        <p>Spring animations with backdrop blur for premium feel</p>
                    </div>
                </div>
            </div>

            {/* MODALS */}

            {/* Basic Modal */}
            <Modal
                isOpen={basicOpen}
                onClose={() => setBasicOpen(false)}
                title="Add New Item"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setBasicOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" onClick={() => setBasicOpen(false)}>
                            Save
                        </button>
                    </>
                }
            >
                <form>
                    <div className="form-group">
                        <label>Item Name</label>
                        <input type="text" placeholder="Enter item name" />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea placeholder="Enter description" rows="4" />
                    </div>
                    <div className="form-group">
                        <label>Category</label>
                        <select>
                            <option value="">Select category</option>
                            <option value="electronics">Electronics</option>
                            <option value="furniture">Furniture</option>
                            <option value="supplies">Supplies</option>
                        </select>
                    </div>
                </form>
            </Modal>

            {/* Wide Modal */}
            <Modal
                isOpen={wideOpen}
                onClose={() => setWideOpen(false)}
                title="Detailed Information"
                wide={true}
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setWideOpen(false)}>
                            Close
                        </button>
                    </>
                }
            >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    <div>
                        <h4 style={{ marginTop: 0 }}>Left Column</h4>
                        <p>This is a wide modal with 850px max-width, perfect for displaying detailed information in a multi-column layout.</p>
                        <div className="form-group">
                            <label>Field 1</label>
                            <input type="text" placeholder="Example field" />
                        </div>
                        <div className="form-group">
                            <label>Field 2</label>
                            <input type="text" placeholder="Example field" />
                        </div>
                    </div>
                    <div>
                        <h4 style={{ marginTop: 0 }}>Right Column</h4>
                        <p>You can organize complex forms or detailed views across multiple columns for better usability.</p>
                        <div className="form-group">
                            <label>Field 3</label>
                            <input type="text" placeholder="Example field" />
                        </div>
                        <div className="form-group">
                            <label>Field 4</label>
                            <input type="text" placeholder="Example field" />
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Long Form Modal */}
            <Modal
                isOpen={longFormOpen}
                onClose={() => setLongFormOpen(false)}
                title="Registration Form"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setLongFormOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-primary" onClick={() => setLongFormOpen(false)}>
                            Submit
                        </button>
                    </>
                }
            >
                <form>
                    <p style={{ marginTop: 0, color: '#64748b' }}>
                        Scroll down to see the sticky footer in action ↓
                    </p>
                    <div className="form-group">
                        <label>Full Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleFormChange('name', e.target.value)}
                            placeholder="John Doe"
                        />
                    </div>
                    <div className="form-group">
                        <label>Email Address *</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleFormChange('email', e.target.value)}
                            placeholder="john@example.com"
                        />
                    </div>
                    <div className="form-group">
                        <label>Phone Number *</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => handleFormChange('phone', e.target.value)}
                            placeholder="+1 (555) 123-4567"
                        />
                    </div>
                    <div className="form-group">
                        <label>Street Address</label>
                        <input
                            type="text"
                            value={formData.address}
                            onChange={(e) => handleFormChange('address', e.target.value)}
                            placeholder="123 Main Street"
                        />
                    </div>
                    <div className="form-group">
                        <label>City</label>
                        <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => handleFormChange('city', e.target.value)}
                            placeholder="New York"
                        />
                    </div>
                    <div className="form-group">
                        <label>ZIP Code</label>
                        <input
                            type="text"
                            value={formData.zipCode}
                            onChange={(e) => handleFormChange('zipCode', e.target.value)}
                            placeholder="10001"
                        />
                    </div>
                    <div className="form-group">
                        <label>Additional Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => handleFormChange('notes', e.target.value)}
                            placeholder="Any additional information..."
                            rows="5"
                        />
                    </div>
                    <div className="form-group">
                        <label>Preferences</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'normal' }}>
                                <input type="checkbox" /> Email notifications
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'normal' }}>
                                <input type="checkbox" /> SMS notifications
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'normal' }}>
                                <input type="checkbox" /> Newsletter subscription
                            </label>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Confirmation Modal */}
            <Modal
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                title="Confirm Deletion"
                footer={
                    <>
                        <button className="btn btn-outline" onClick={() => setConfirmOpen(false)}>
                            Cancel
                        </button>
                        <button className="btn btn-danger" onClick={() => setConfirmOpen(false)}>
                            Yes, Delete
                        </button>
                    </>
                }
            >
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
                    <h3 style={{ margin: '0 0 0.75rem', color: '#0f172a' }}>
                        Delete this item?
                    </h3>
                    <p style={{ margin: 0, color: '#64748b', lineHeight: '1.6' }}>
                        This action cannot be undone. The item will be permanently removed from the system.
                    </p>
                </div>
            </Modal>

            {/* No Close Options Modal */}
            <Modal
                isOpen={noCloseOpen}
                onClose={() => setNoCloseOpen(false)}
                title="Important Notice"
                closeOnOverlayClick={false}
                footer={
                    <>
                        <button className="btn btn-primary" onClick={() => setNoCloseOpen(false)}>
                            I Understand
                        </button>
                    </>
                }
            >
                <div style={{ padding: '1rem 0' }}>
                    <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
                        <strong style={{ color: '#92400e' }}>⚠️ Note:</strong> This modal can only be closed by clicking the button or pressing ESC.
                    </div>
                    <p>
                        Clicking outside the modal or the close button (X) will not close this dialog.
                        This is useful for critical confirmations or required actions.
                    </p>
                    <p style={{ marginBottom: 0 }}>
                        Try clicking outside the modal - it won't close!
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default ModalDemo;
