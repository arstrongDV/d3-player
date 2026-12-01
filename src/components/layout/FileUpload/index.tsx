import { useEffect, useState, type DragEvent } from 'react';
import { UploadIcon } from '../../../assets/icons';
import style from './fileUpload.module.css';

type FileUploadProps = {
  onSelect: (file: File) => void;
};

const FileUpload = ({ onSelect }: FileUploadProps) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const selectFirst = (files: FileList | null) => {
        const file = files?.[0];
        if(file) onSelect(file);
    }

    const handleDragOver = (event: DragEvent<HTMLLabelElement>) =>{
        event.preventDefault(); // allow dropping here
        event.dataTransfer.dropEffect = 'copy';
        setIsDragOver(true);
    }

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();  // don't let the browser open the file
        setIsDragOver(true);
        selectFirst(event.dataTransfer.files);
    }

    useEffect(() => {
        const prevent = (event: Event) => event.preventDefault();
        window.addEventListener('dragover', prevent);
        window.addEventListener('drop', prevent);

        return () => {
            window.removeEventListener('dragover', prevent);
            window.removeEventListener('drop', prevent);
        }
    }, []);

  return (
    <label 
        className={`${style.dropzone} ${isDragOver ? style.dragOver : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
    >
      <span className={style.icon}>
        <UploadIcon size={28} />
      </span>
      <span className={style.title}>
        {isDragOver ? 'Drop it here' : 'Drag & drop a sound or click to choose'}
      </span>
      <span className={style.hint}>MP3, WAV, OGG or any other audio file</span>

      <input
        type="file"
        name="sound"
        accept="audio/*"
        className={style.visuallyHidden}
        onChange={event => selectFirst(event.target.files)}
      />
    </label>
  );
};

export default FileUpload;
