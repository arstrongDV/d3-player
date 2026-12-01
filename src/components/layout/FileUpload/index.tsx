import { UploadIcon } from '../../../assets/icons';
import style from './fileUpload.module.css';

type FileUploadProps = {
  onSelect: (file: File) => void;
};

const FileUpload = ({ onSelect }: FileUploadProps) => {
  return (
    <label className={style.dropzone}>
      <span className={style.icon}>
        <UploadIcon size={28} />
      </span>
      <span className={style.title}>Choose a sound</span>
      <span className={style.hint}>MP3, WAV, OGG or any other audio file</span>

      <input
        type="file"
        name="sound"
        accept="audio/*"
        className={style.visuallyHidden}
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) onSelect(file);
        }}
      />
    </label>
  );
};

export default FileUpload;
