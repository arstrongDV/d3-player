import React from 'react';
import style from './fileUpload.module.css';
import { UploadIcon } from '../../../assets/icons';

type FileUploadProps = {
    onSelect: (file: File) => void;
}

const FileUpload = ({ onSelect }: FileUploadProps) => {

  return (
    <label className={style.uploadButton}>
        <UploadIcon />
        Choose a sound
        <input 
            type="file" 
            name="sound"
            accept="audio/*" 
            className={style.visuallyHidden}  
            onChange={(e) => {
                let file = e.target.files?.[0];
                if(file) onSelect(file);
            }} 
        />
    </label>
  )
}

export default React.memo(FileUpload);
