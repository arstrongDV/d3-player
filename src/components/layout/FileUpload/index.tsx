import React from 'react';
import style from './fileUpload.module.css';

type FileUploadProps = {
    onSelect: (file: File) => void;
}

const FileUpload = ({ onSelect }: FileUploadProps) => {
  return (
    <div className={style.uploaderContainer}>
        Choose a sound &nbsp;
        <input
            type="file"
            name="sound"
            onChange={(e) => {
                let file = e.target.files?.[0];
                if(file) onSelect(file);
            }}
            accept="audio/*"
        />
    </div>
  )
}

export default FileUpload
