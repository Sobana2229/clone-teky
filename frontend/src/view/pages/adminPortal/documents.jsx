import React, { useState, useEffect, useRef } from 'react';
import { Folder, File, Plus, Trash, DotsThree, FunnelSimple, Briefcase, User, PencilSimple } from '@phosphor-icons/react';
import { toast } from 'react-toastify';
import documentStoreManagements from '../../../store/tdPayroll/document';

function DocumentPages() {
    const { createFolder, getFolderList, deleteFolder, updateFolder, folderListOrg, loading, error, clearError } = documentStoreManagements();
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [showFolderModal, setShowFolderModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [editingFolder, setEditingFolder] = useState(null);
    const [showFolderMenu, setShowFolderMenu] = useState(null);
    const menuRef = useRef(null);
    
    const [documents, setDocuments] = useState([
        {
            id: 1,
            fileName: 'images (1).jpeg',
            folderName: 'Teat',
            name: 'All Employees',
            uploadedOn: '08/10/2025 05:39 PM',
            file: null
        }
    ]);
    
    // Upload form state
    const [uploadForm, setUploadForm] = useState({
        file: null,
        folderName: '',
        name: '',
        employeeStatus: '',
        employeeId: ''
    });

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowFolderMenu(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Fetch folder list on mount
    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        getFolderList(access_token, 'org');
    }, []);

    // Handle add/edit folder
    const handleSaveFolder = async () => {
        const access_token = localStorage.getItem("accessToken");
        let response;
        
        if (editingFolder) {
            // Update folder
            response = await updateFolder({ name: newFolderName }, access_token, 'org', editingFolder.uuid);
        } else {
            // Create folder
            response = await createFolder({ name: newFolderName }, access_token, 'org');
        }
        
        if (response) {
            await getFolderList(access_token, 'org');
            
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            
            setNewFolderName('');
            setEditingFolder(null);
            setShowFolderModal(false);
        }
    };

    // Handle edit folder click
    const handleEditFolder = (folder) => {
        setEditingFolder(folder);
        setNewFolderName(folder.name);
        setShowFolderModal(true);
        setShowFolderMenu(null);
    };

    // Handle file input change
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setUploadForm({
                ...uploadForm,
                file: file
            });
        }
    };

    // Handle upload form submit
    const handleUploadSubmit = () => {
        const formData = new FormData();
        formData.append('file', uploadForm.file);
        formData.append('folderName', uploadForm.folderName);
        formData.append('name', uploadForm.name);
        formData.append('employeeStatus', uploadForm.employeeStatus);
        formData.append('employeeId', uploadForm.employeeId);

        console.log('=== FormData Contents ===');
        for (let [key, value] of formData.entries()) {
            console.log(`${key}:`, value);
        }

        const newDocument = {
            id: documents.length + 1,
            fileName: uploadForm.file.name,
            folderName: uploadForm.folderName,
            name: uploadForm.name,
            uploadedOn: new Date().toLocaleString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }),
            file: uploadForm.file
        };
        
        setDocuments([...documents, newDocument]);
        
        setUploadForm({
            file: null,
            folderName: '',
            name: '',
            employeeStatus: '',
            employeeId: ''
        });
        setShowUploadModal(false);
    };

    // Handle delete folder
    const handleDeleteFolder = async (folderUuid) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await deleteFolder(access_token, 'org', folderUuid);
        
        if (response) {
            await getFolderList(access_token, 'org');
            
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            
            if (selectedFolder?.uuid === folderUuid) {
                setSelectedFolder(null);
            }
        }
        setShowFolderMenu(null);
    };

    // Filter documents by selected folder
    const filteredDocuments = selectedFolder 
        ? documents.filter(doc => doc.folderName === selectedFolder.name)
        : documents;

    return (
        <div className="w-full flex h-screen bg-gray-50">
            {/* Left Sidebar */}
            <div className="w-64 bg-white border-r border-gray-200 p-4">
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-3">Documents</h2>
                    
                    {/* All Documents Button */}
                    <button
                        onClick={() => setSelectedFolder(null)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg mb-2 transition-colors ${
                            !selectedFolder 
                                ? 'bg-purple-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <File size={20} weight="duotone" />
                        <span>All Documents</span>
                    </button>
                </div>

                {/* Org Folder Section */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-gray-700">
                            <Folder size={20} weight="duotone" />
                            <span className="font-medium">Org Folder</span>
                        </div>
                        <button
                            onClick={() => {
                                setEditingFolder(null);
                                setNewFolderName('');
                                setShowFolderModal(true);
                            }}
                            className="p-1 hover:bg-purple-100 rounded-lg transition-colors"
                            disabled={loading}
                        >
                            <Plus size={20} weight="bold" className="text-purple-600" />
                        </button>
                    </div>

                    {/* Folder List */}
                    <div className="space-y-1 ml-2">
                        {folderListOrg?.map(folder => (
                            <div
                                key={folder.uuid}
                                className={`flex items-center justify-between group px-3 py-2 rounded-lg cursor-pointer transition-colors relative ${
                                    selectedFolder?.uuid === folder.uuid
                                        ? 'bg-purple-50 text-purple-600'
                                        : 'hover:bg-gray-100 text-gray-700'
                                }`}
                            >
                                <span onClick={() => setSelectedFolder(folder)} className="flex-1">
                                    {folder.name}
                                </span>
                                <button
                                    onClick={() => setShowFolderMenu(showFolderMenu === folder.uuid ? null : folder.uuid)}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity"
                                >
                                    <DotsThree size={16} weight="bold" />
                                </button>

                                {/* Folder Menu Popup */}
                                {showFolderMenu === folder.uuid && (
                                    <div 
                                        ref={menuRef}
                                        className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1 min-w-[120px]"
                                    >
                                        <button
                                            onClick={() => handleEditFolder(folder)}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                        >
                                            <PencilSimple size={16} />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            onClick={() => handleDeleteFolder(folder.uuid)}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            <Trash size={16} />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-6">
                <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-200">
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-800">
                                {selectedFolder ? selectedFolder.name : 'All Documents'}
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                {filteredDocuments.length} document(s)
                            </p>
                        </div>
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            <Plus size={20} weight="bold" />
                            Add Documents
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="flex items-center gap-4 p-4 border-b border-gray-200">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <FunnelSimple size={16} />
                            <span>FILTER BY :</span>
                        </div>
                        <select className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm">
                            <option>Select Employee Status</option>
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                        <select className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-sm">
                            <option>Select an Employee</option>
                        </select>
                    </div>

                    {/* Table */}
                    <div className="flex-1 overflow-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                                <tr>
                                    <th className="px-4 py-3 text-left">
                                        <input type="checkbox" className="rounded" />
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                        File Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                        Folder Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                        Uploaded On
                                    </th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDocuments?.map(doc => (
                                    <tr key={doc.id} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <input type="checkbox" className="rounded" />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 text-sm text-blue-600 hover:underline cursor-pointer">
                                                <File size={18} />
                                                {doc.fileName}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-700">{doc.folderName}</td>
                                        <td className="px-4 py-3 text-sm text-gray-700">{doc.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-700">{doc.uploadedOn}</td>
                                        <td className="px-4 py-3">
                                            <button className="text-gray-400 hover:text-gray-600">
                                                <DotsThree size={20} weight="bold" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add/Edit Folder Modal */}
            {showFolderModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96">
                        <h3 className="text-lg font-semibold mb-4">
                            {editingFolder ? 'Edit Folder' : 'Add New Folder'}
                        </h3>

                        <div>
                            <input
                                type="text"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                placeholder="Folder name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
                                disabled={loading}
                            />
                            <div className="flex gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFolderModal(false);
                                        setNewFolderName('');
                                        setEditingFolder(null);
                                        clearError();
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSaveFolder}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    disabled={loading}
                                >
                                    {loading ? (editingFolder ? 'Updating...' : 'Creating...') : (editingFolder ? 'Update' : 'Add Folder')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload File Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96">
                        <h3 className="text-lg font-semibold mb-4">Upload Document</h3>
                        <div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        File *
                                    </label>
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                    {uploadForm.file && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            Selected: {uploadForm.file.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Folder Name *
                                    </label>
                                    <select
                                        value={uploadForm.folderName}
                                        onChange={(e) => setUploadForm({...uploadForm, folderName: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    >
                                        <option value="">Select folder</option>
                                        {folderListOrg?.map(folder => (
                                            <option key={folder.uuid} value={folder.name}>
                                                {folder.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Document Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={uploadForm.name}
                                        onChange={(e) => setUploadForm({...uploadForm, name: e.target.value})}
                                        placeholder="e.g., All Employees"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                                        <Briefcase size={16} />
                                        Employee Status
                                    </label>
                                    <select
                                        value={uploadForm.employeeStatus}
                                        onChange={(e) => setUploadForm({...uploadForm, employeeStatus: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    >
                                        <option value="">Select status</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                                        <User size={16} />
                                        Employee ID
                                    </label>
                                    <input
                                        type="text"
                                        value={uploadForm.employeeId}
                                        onChange={(e) => setUploadForm({...uploadForm, employeeId: e.target.value})}
                                        placeholder="Employee ID"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end mt-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUploadModal(false);
                                        setUploadForm({
                                            file: null,
                                            folderName: '',
                                            name: '',
                                            employeeStatus: '',
                                            employeeId: ''
                                        });
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleUploadSubmit}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                                >
                                    Upload
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DocumentPages;
