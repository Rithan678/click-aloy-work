import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, FolderTree, Settings, LogOut, User } from 'lucide-react';

const AdminDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [activeTab, setActiveTab] = React.useState('Staff'); // 'Staff', 'Departments', or 'Classes'
    const [departments, setDepartments] = React.useState([]);
    const [classes, setClasses] = React.useState([]);
    const [staffMembers, setStaffMembers] = React.useState([]);
    const [newDept, setNewDept] = React.useState('');
    const [newClass, setNewClass] = React.useState({ dept_id: '', year: '1', semester: '1', section: '' });
    const [loading, setLoading] = React.useState(false);

    const logout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    const fetchDepartments = async () => {
        try {
            const res = await fetch('http://localhost:8000/departments');
            const data = await res.json();
            setDepartments(data);
        } catch (err) {
            console.error('Error fetching departments:', err);
        }
    };

    const fetchClasses = async () => {
        try {
            const res = await fetch('http://localhost:8000/classes');
            const data = await res.json();
            setClasses(data);
        } catch (err) {
            console.error('Error fetching classes:', err);
        }
    };

    const fetchStaff = async () => {
        try {
            const res = await fetch('http://localhost:8000/staff');
            const data = await res.json();
            setStaffMembers(data);
        } catch (err) {
            console.error('Error fetching staff:', err);
        }
    };

    const assignGuide = async (classId, staffId) => {
        if (!staffId) return;
        setLoading(true);
        try {
            await fetch(`http://localhost:8000/staff/assign-guide?class_id=${classId}&staff_id=${staffId}`, {
                method: 'POST'
            });
            fetchClasses();
        } catch (err) {
            console.error('Error assigning guide:', err);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        if (activeTab === 'Departments' || activeTab === 'Classes') {
            fetchDepartments();
        }
        if (activeTab === 'Classes') {
            fetchClasses();
            fetchStaff();
        }
    }, [activeTab]);

    const addDepartment = async (e) => {
        e.preventDefault();
        if (!newDept) return;
        setLoading(true);
        try {
            await fetch(`http://localhost:8000/departments?name=${encodeURIComponent(newDept)}`, {
                method: 'POST'
            });
            setNewDept('');
            fetchDepartments();
        } catch (err) {
            console.error('Error adding department:', err);
        } finally {
            setLoading(false);
        }
    };

    const deleteDepartment = async (id) => {
        if (!confirm('Are you sure you want to delete this department?')) return;
        try {
            await fetch(`http://localhost:8000/departments/${id}`, {
                method: 'DELETE'
            });
            fetchDepartments();
        } catch (err) {
            console.error('Error deleting department:', err);
        }
    };

    const addClass = async (e) => {
        e.preventDefault();
        const { dept_id, year, semester, section } = newClass;
        if (!dept_id || !section) return;
        setLoading(true);
        try {
            await fetch(`http://localhost:8000/classes?dept_id=${dept_id}&year=${year}&semester=${semester}&section=${encodeURIComponent(section)}`, {
                method: 'POST'
            });
            setNewClass({ dept_id: '', year: '1', semester: '1', section: '' });
            fetchClasses();
        } catch (err) {
            console.error('Error adding class:', err);
        } finally {
            setLoading(false);
        }
    };

    const deleteClass = async (id) => {
        if (!confirm('Are you sure you want to delete this class?')) return;
        try {
            await fetch(`http://localhost:8000/classes/${id}`, {
                method: 'DELETE'
            });
            fetchClasses();
        } catch (err) {
            console.error('Error deleting class:', err);
        }
    };

    return (
        <div className="relative min-h-screen bg-[#0f172a] flex text-white overflow-hidden">
            {/* Background Blobs */}
            <div className="fixed top-0 -left-4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
            <div className="fixed top-0 -right-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
            <div className="fixed -bottom-8 left-1/2 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>

            {/* Sidebar */}
            <aside className="w-72 glass-morphism-heavy border-r border-white/5 p-8 flex flex-col h-screen fixed z-20">
                <div className="flex items-center gap-4 mb-12">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <LayoutDashboard size={24} className="text-white text-glow" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Admin</h1>
                        <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-widest">Control Panel</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-3">
                    <div onClick={() => setActiveTab('Staff')}>
                        <NavItem icon={<Users size={20} />} label="Staff Members" active={activeTab === 'Staff'} />
                    </div>
                    <div onClick={() => setActiveTab('Departments')}>
                        <NavItem icon={<FolderTree size={20} />} label="Departments" active={activeTab === 'Departments'} />
                    </div>
                    <div onClick={() => setActiveTab('Classes')}>
                        <NavItem icon={<LayoutDashboard size={20} />} label="Class Groups" active={activeTab === 'Classes'} />
                    </div>
                    <div className="pt-6 mt-6 border-t border-white/5">
                        <NavItem icon={<Settings size={20} />} label="System Settings" />
                    </div>
                </nav>

                <button
                    onClick={logout}
                    className="mt-auto flex items-center gap-3 text-gray-500 hover:text-red-400 transition-all p-4 rounded-2xl hover:bg-red-500/10 group active:scale-95"
                >
                    <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
                    <span className="font-medium">Logout</span>
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-72 p-12 relative z-10 overflow-y-auto h-screen">
                <header className="flex justify-between items-center mb-12">
                    <div className="space-y-1">
                        <h2 className="text-4xl font-bold tracking-tight text-gradient">
                            {activeTab === 'Staff' && 'System Overview'}
                            {activeTab === 'Departments' && 'Departments'}
                            {activeTab === 'Classes' && 'Academic Classes'}
                        </h2>
                        <p className="text-gray-400 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
                            {activeTab === 'Staff' && 'Manage Click Aloysius system modules'}
                            {activeTab === 'Departments' && 'Add or remove college departments'}
                            {activeTab === 'Classes' && 'Organize student groups by department and year'}
                        </p>
                    </div>
                    <div className="flex items-center gap-6 glass-morphism p-2 pr-6 rounded-full border-white/5">
                        <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full border border-white/10 flex items-center justify-center overflow-hidden">
                            <User size={24} className="text-indigo-300" />
                        </div>
                        <div className="hidden md:block">
                            <p className="text-sm font-bold tracking-tight">{user.name || 'Master Admin'}</p>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Superuser</p>
                        </div>
                    </div>
                </header>

                {activeTab === 'Staff' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-8"
                    >
                        <StatCard title="Total Students" value="1,240" color="indigo" icon={<Users size={24} />} />
                        <StatCard title="Active Events" value="12" color="purple" icon={<FolderTree size={24} />} />
                        <StatCard title="Pending Approvals" value="45" color="pink" icon={<Settings size={24} />} />
                    </motion.div>
                )}

                {activeTab === 'Departments' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-10"
                    >
                        <form onSubmit={addDepartment} className="glass-morphism p-8 rounded-3xl flex gap-6 items-end border-white/10 shadow-2xl">
                            <div className="flex-1 space-y-3">
                                <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">New Department Name</label>
                                <input
                                    type="text"
                                    value={newDept}
                                    onChange={(e) => setNewDept(e.target.value)}
                                    placeholder="Enter department name..."
                                    className="w-full bg-[#0f172a]/40 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/30 transition-all placeholder:text-gray-600"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 px-10 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 disabled:opacity-50 h-[58px]"
                            >
                                {loading ? 'Processing...' : 'Add Department'}
                            </button>
                        </form>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {departments.map((dept) => (
                                <motion.div
                                    key={dept.id}
                                    layout
                                    className="glass-morphism card-hover p-8 rounded-3xl flex justify-between items-center group relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
                                    <div className="relative z-10">
                                        <h4 className="font-bold text-xl tracking-tight mb-1">{dept.dept_name}</h4>
                                        <div className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">ID: {dept.id}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteDepartment(dept.id)}
                                        className="text-gray-500 hover:text-red-400 p-3 rounded-xl hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 relative z-10"
                                    >
                                        <LogOut size={20} />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {activeTab === 'Classes' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-10"
                    >
                        {/* Add Class Form */}
                        <form onSubmit={addClass} className="glass-morphism p-8 rounded-3xl space-y-8 border-white/10 shadow-2xl">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Department</label>
                                    <select
                                        value={newClass.dept_id}
                                        onChange={(e) => setNewClass({ ...newClass, dept_id: e.target.value })}
                                        className="w-full bg-[#0f172a]/40 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none"
                                    >
                                        <option value="" className="bg-[#1e293b]">Select Unit</option>
                                        {departments.map(d => <option key={d.id} value={d.id} className="bg-[#1e293b]">{d.dept_name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Year</label>
                                    <select
                                        value={newClass.year}
                                        onChange={(e) => setNewClass({ ...newClass, year: e.target.value })}
                                        className="w-full bg-[#0f172a]/40 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none appearance-none"
                                    >
                                        <option value="1" className="bg-[#1e293b]">1st Year</option>
                                        <option value="2" className="bg-[#1e293b]">2nd Year</option>
                                        <option value="3" className="bg-[#1e293b]">3rd Year</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Semester</label>
                                    <select
                                        value={newClass.semester}
                                        onChange={(e) => setNewClass({ ...newClass, semester: e.target.value })}
                                        className="w-full bg-[#0f172a]/40 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none appearance-none"
                                    >
                                        {[1, 2, 3, 4, 5, 6].map(s => <option key={s} value={s} className="bg-[#1e293b]">Semester {s}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Section</label>
                                    <input
                                        type="text"
                                        value={newClass.section}
                                        onChange={(e) => setNewClass({ ...newClass, section: e.target.value })}
                                        placeholder="e.g. A, B or C"
                                        className="w-full bg-[#0f172a]/40 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none placeholder:text-gray-600"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 py-5 rounded-2xl font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {loading ? 'Finalizing Setup...' : 'Create Academic Class'}
                            </button>
                        </form>

                        {/* Class List */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {classes.map((cls) => (
                                <motion.div
                                    key={cls.id}
                                    layout
                                    className="glass-morphism card-hover p-8 rounded-3xl border border-white/5 relative group overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
                                    <div className="relative z-10 flex flex-col h-full">
                                        <h4 className="font-bold text-lg text-indigo-400 tracking-wide uppercase mb-2">{cls.dept_name}</h4>
                                        <div className="space-y-1 mb-6">
                                            <p className="text-3xl font-black tracking-tighter">Year {cls.year}</p>
                                            <p className="text-gray-400 font-medium">Semester {cls.semester} • Section {cls.section}</p>
                                        </div>

                                        <div className="mt-auto pt-6 border-t border-white/5 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Class Guide</label>
                                                {cls.guide_name && (
                                                    <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded-md font-bold">Assigned</span>
                                                )}
                                            </div>
                                            <select
                                                value={staffMembers.find(s => s.name === cls.guide_name)?.id || ''}
                                                onChange={(e) => assignGuide(cls.id, e.target.value)}
                                                className="w-full bg-[#0f172a]/60 border border-white/10 rounded-xl py-3 px-4 text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50 transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="">Select Guide</option>
                                                {staffMembers.map(staff => (
                                                    <option key={staff.id} value={staff.id}>{staff.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteClass(cls.id)}
                                        className="absolute top-6 right-6 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all group-hover:rotate-12"
                                    >
                                        <LogOut size={20} />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </main>
        </div>
    );
};

const NavItem = ({ icon, label, active = false }) => (
    <motion.div
        whileHover={{ x: 5 }}
        className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${active ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-xl shadow-indigo-600/20 active-glow' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
    >
        <span className={`${active ? 'text-white' : 'text-indigo-400/50'}`}>{icon}</span>
        <span className="font-bold tracking-tight">{label}</span>
    </motion.div>
);

const StatCard = ({ title, value, color, icon }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="glass-morphism p-8 rounded-3xl border border-white/5 relative overflow-hidden group h-full"
    >
        <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${color}-500/10 blur-2xl rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
        <div className="flex justify-between items-start mb-6">
            <div className={`w-12 h-12 bg-${color}-500/10 rounded-2xl flex items-center justify-center text-${color}-400`}>
                {icon}
            </div>
            <div className={`h-1.5 w-8 rounded-full bg-${color}-500/30`}></div>
        </div>
        <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-4xl font-black tracking-tighter">{value}</h3>
    </motion.div>
);

export default AdminDashboard;
