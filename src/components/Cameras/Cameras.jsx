import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Cameras.css";
import { fetchCamerasAPI, updateCameraStatusAPI } from "../../services/cameraapi";
import {
    CheckCircle2,
    XCircle,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Search,
    MapPin,
    Wifi,
    Cloud,
    HardDrive
} from "lucide-react";

const healthGrades = ["A", "B", "C"];

const getRandomHealth = () =>
    healthGrades[Math.floor(Math.random() * healthGrades.length)];

const shouldShowStorage = () => Math.random() > 0.5;

export default function Cameras() {
    const [cameras, setCameras] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [selected, setSelected] = useState(new Set());
    const fetched = useRef(false);
    const loadCameras = async () => {
        setLoading(true);
        try {
            const data = await fetchCamerasAPI();

            const formatted = data.map(cam => ({
                ...cam,
                status: cam.status?.toLowerCase() === "active" ? "Active" : "Inactive",
                health: getRandomHealth(),
                showStorage: shouldShowStorage()
            }));

            setCameras(formatted);
        } catch (e) {
            console.error(e);
            setCameras([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (fetched.current) return;
        fetched.current = true;
        loadCameras();
    }, []);

    const toggleStatus = async cam => {
        const nextStatus = cam.status === "Active" ? "Inactive" : "Active";
        setCameras(prev =>
            prev.map(c => (c.id === cam.id ? { ...c, status: nextStatus } : c))
        );
        try {
            await updateCameraStatusAPI(cam.id, nextStatus);
        } catch {
            loadCameras();
        }
    };

    const deleteCamera = id => {
        setCameras(prev => prev.filter(c => c.id !== id));
        setSelected(prev => {
            const copy = new Set(prev);
            copy.delete(id);
            return copy;
        });
    };

    const locations = useMemo(
        () => [...new Set(cameras.map(c => c.location))],
        [cameras]
    );

    const filtered = useMemo(() => {
        return cameras
            .filter(c => (location ? c.location === location : true))
            .filter(c =>
                status ? c.status.toLowerCase() === status.toLowerCase() : true
            )
            .filter(c =>
                `${c.name} ${c.location}`.toLowerCase().includes(search.toLowerCase())
            );
    }, [cameras, location, status, search]);

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const paginated = useMemo(
        () => filtered.slice((page - 1) * limit, page * limit),
        [filtered, page, limit]
    );

    useEffect(() => {
        setPage(1);
    }, [search, location, status, limit]);

    const toggleOne = id => {
        setSelected(prev => {
            const copy = new Set(prev);
            copy.has(id) ? copy.delete(id) : copy.add(id);
            return copy;
        });
    };

    const allSelected = paginated.length > 0 && paginated.every(c => selected.has(c.id));
    const toggleAll = () => {
        setSelected(prev => {
            const copy = new Set(prev);

            if (allSelected) {
                paginated.forEach(c => copy.delete(c.id));
            } else {
                paginated.forEach(c => copy.add(c.id));
            }

            return copy;
        });
    };

    return (
        <div className="camera-page">
            <div className="header">
                <h2>Cameras</h2>
                <p>Manage your cameras here.</p>
            </div>

            <div className="filter-bar">
                <div className="filters-left">
                    <div className="input-wrapper">
                        <MapPin size={16} className="input-icon" />
                        <select value={location} onChange={e => setLocation(e.target.value)}>
                            <option value="">Location</option>
                            {locations.map(loc => (
                                <option key={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-wrapper">
                        <Wifi size={16} className="input-icon" />
                        <select value={status} onChange={e => setStatus(e.target.value)}>
                            <option value="">Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                <div className="input-wrapper search">
                    <input
                        placeholder="Search"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <Search size={16} className="input-icon" />
                </div>
            </div>

            <div className="table-wrapper">
                <div className={`table-scroll ${paginated.length > 11 ? "scroll-enabled" : ""}`}>

                    <table>
                        <thead>
                            <tr>
                                <th>
                                    <input type="checkbox" checked={allSelected} onChange={toggleAll} /> NAME
                                </th>
                                <th>HEALTH</th>
                                <th>LOCATION</th>
                                <th>RECORDER</th>
                                <th>TASKS</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="loading">
                                        Loading Cameras...
                                    </td>
                                </tr>
                            ) : paginated.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="loading">
                                        No cameras found
                                    </td>
                                </tr>
                            ) : (
                                paginated.map(cam => (
                                    <tr key={cam.id}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={selected.has(cam.id)}
                                                onChange={() => toggleOne(cam.id)}
                                            />
                                            {cam.name}
                                        </td>

                                        <td>
                                            <div className="health-cell">
                                                <Cloud size={16} />
                                                {cam.showStorage && <HardDrive size={16} />}
                                                <div className={`health-ring ${cam.health}`}>
                                                    <span>{cam.health}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{cam.location}</td>
                                        <td>{cam.recorder || "N/A"}</td>
                                        <td>{cam.tasks || "N/A"}</td>

                                        <td>
                                            <span className={`status-badge ${cam.status === "Active" ? "active" : "inactive"}`}>
                                                {cam.status}
                                            </span>
                                        </td>

                                        <td className="actions">
                                            {cam.status === "Active" ? (
                                                <CheckCircle2 className="icon green" onClick={() => toggleStatus(cam)} />
                                            ) : (
                                                <XCircle className="icon gray" onClick={() => toggleStatus(cam)} />
                                            )}

                                            <Trash2 className="icon delete" onClick={() => deleteCamera(cam.id)} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="pagination">
                    <select value={limit} onChange={e => setLimit(Number(e.target.value))}>
                        {[5, 10, 15, 20].map(n => (
                            <option key={n}>{n}</option>
                        ))}
                    </select>

                    <span>
                        {total === 0
                            ? "0"
                            : `${(page - 1) * limit + 1}-${Math.min(page * limit, total)}`} of {total}
                    </span>

                    <ChevronLeft
                        className={`pager ${page === 1 ? "disabled" : ""}`}
                        onClick={() => page > 1 && setPage(p => p - 1)}
                    />

                    <ChevronRight
                        className={`pager ${page === totalPages || totalPages === 0 ? "disabled" : ""}`}
                        onClick={() => page < totalPages && setPage(p => p + 1)}
                    />
                </div>
            </div>
        </div>
    );
}
