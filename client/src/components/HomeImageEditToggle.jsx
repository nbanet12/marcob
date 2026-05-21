import { useHomeImageEdit } from '../context/HomeImageEdit';
import { TweakHint, TweakToggle } from '../tweaks/TweaksPanel';

export default function HomeImageEditToggle() {
  const { editMode, setEditMode } = useHomeImageEdit();
  return (
    <>
      <TweakToggle label="Image edit" value={editMode} onChange={setEditMode} />
      <TweakHint>
        홈 히어로·에디션 제품 5장을 탭해 교체. 끄면 플레이스홀더로 복귀 · 새로고침 시 초기화
      </TweakHint>
    </>
  );
}
