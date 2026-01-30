import React, { useState, useEffect } from 'react';
import {
    Users, Shield, Activity, Truck, Heart, BarChart3,
    ArrowRight, ChevronRight, Globe, Layers, LayoutGrid
} from 'lucide-react';
import axios from 'axios';
import './HubNavigator.css';

const HubNavigator = ({ onNodeSelect }) => {
    const [nodes, setNodes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNodes();
    }, []);

    const fetchNodes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/nodes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNodes(res.data);
        } catch (error) {
            console.error("HubNavigator fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    const hierarchyRules = {
        'Airport': ['Administration', 'Operations', 'Ground Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring'],
        'Administration': ['Users', 'Roles', 'Permissions'],
        'Operations': ['Flights', 'Aircraft', 'Crew', 'Flight Routes'],
        'Ground Operations': ['Infrastructure', 'Ground Staff'],
        'Passenger Services': ['Passengers', 'Baggage'],
        'Safety & Security': ['Security Staff', 'Surveillance', 'Emergency Response'],
        'Reports & Monitoring': ['Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports']
    };

    const getModuleIcon = (type) => {
        const iconMap = {
            'Administration': <Shield size={24} />,
            'Operations': <Activity size={24} />,
            'Ground Operations': <Truck size={24} />,
            'Passenger Services': <Heart size={24} />,
            'Safety & Security': <Shield size={24} />,
            'Reports & Monitoring': <BarChart3 size={24} />
        };
        return iconMap[type] || <Layers size={24} />;
    };

    const buildFullHierarchy = () => {
        const root = nodes.find(n => n.node_type === 'Airport' && n.parent_id === null);
        if (!root) return [];

        const lv2 = nodes.filter(n => n.parent_id === root.id);

        // Sort according to hierarchyRules
        const order = hierarchyRules['Airport'];
        lv2.sort((a, b) => order.indexOf(a.node_type) - order.indexOf(b.node_type));

        return lv2.map(module => {
            const children = nodes.filter(n => n.parent_id === module.id);
            // Sort children
            const childOrder = hierarchyRules[module.node_type] || [];
            children.sort((a, b) => childOrder.indexOf(a.node_type) - childOrder.indexOf(b.node_type));

            return {
                ...module,
                children: children.map(child => ({
                    ...child,
                    children: nodes.filter(n => n.parent_id === child.id)
                }))
            };
        });
    };

    const fullHierarchy = buildFullHierarchy();

    if (loading) return <div className="hub-loading">Initializing Hub Interface...</div>;

    return (
        <div className="hub-navigator fade-in">
            <div className="hub-welcome">
                <h1>Airport Control Center</h1>
                <p>Select a module to manage operational parameters and strategic data.</p>
            </div>

            <div className="hub-grid">
                {fullHierarchy.map(module => (
                    <div key={module.id} className="module-card">
                        <div className="module-header" onClick={() => onNodeSelect(module)}>
                            <div className="module-icon-box">
                                {getModuleIcon(module.node_type)}
                            </div>
                            <div className="module-title">
                                <h3>{module.name}</h3>
                                <span>{module.children.length} Sub-modules</span>
                            </div>
                            <button className="module-enter-btn">
                                <ArrowRight size={18} />
                            </button>
                        </div>

                        <div className="module-content">
                            <ul className="submodule-list">
                                {module.children.map(child => (
                                    <li key={child.id} className="submodule-item">
                                        <div className="submodule-main" onClick={() => onNodeSelect(child)}>
                                            <ChevronRight size={14} className="bullet" />
                                            <span>{child.name}</span>
                                        </div>
                                        {child.children.length > 0 && (
                                            <div className="nested-links">
                                                {child.children.map(nest => (
                                                    <button
                                                        key={nest.id}
                                                        className="nest-link"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onNodeSelect(nest);
                                                        }}
                                                    >
                                                        {nest.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HubNavigator;
