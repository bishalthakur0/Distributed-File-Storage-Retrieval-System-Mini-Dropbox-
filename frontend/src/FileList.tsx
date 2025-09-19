import React, { useEffect, useState } from 'react';

interface FileItem {
  fileId: string;
  filename: string;
  uploadDate: string;
}

const FileList: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/files'); // Assuming an endpoint to list files
      const data = await response.json();
      if (response.ok) {
        setFiles(data.files);
      } else {
        setMessage(`Failed to fetch files: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      setMessage('Error fetching files.');
    }
  };

  const handleDownload = async (fileId: string, filename: string) => {
    try {
      const response = await fetch(`http://localhost:3000/api/files/download/${fileId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        const errorData = await response.json();
        setMessage(`Failed to download file: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error downloading file:', error);
      setMessage('Error downloading file.');
    }
  };

  return (
    <div className="file-list-container">
      <h2>Uploaded Files</h2>
      {message && <p>{message}</p>}
      {files.length === 0 ? (
        <p>No files uploaded yet.</p>
      ) : (
        <ul>
          {files.map((file) => (
            <li key={file.fileId}>
              {file.filename} (Uploaded: {new Date(file.uploadDate).toLocaleDateString()})
              <button onClick={() => handleDownload(file.fileId, file.filename)}>Download</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FileList;