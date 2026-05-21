import { useEffect } from 'react';
import { useRoute } from './hooks/useRoute';
import { Nav } from './components';
import {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakColor,
} from './tweaks/TweaksPanel';
import Home from './pages/Home';
import Listing from './pages/Listing';
import Detail from './pages/Detail';
import Story from './pages/Story';
import Collections from './pages/Collections';
import CollectionDetail from './pages/CollectionDetail';

const TWEAK_DEFAULTS = window.TWEAK_DEFAULTS || { bgColor: '#f3efe7' };

export default function App() {
  const route = useRoute();
  const { parts } = route;
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    document.documentElement.style.setProperty('--bone', t.bgColor);
  }, [t.bgColor]);

  let page;
  if (parts.length === 0 || parts[0] === '') {
    page = <Home />;
  } else if (parts[0] === 'shop' && parts.length === 1) {
    page = <Listing />;
  } else if (parts[0] === 'shop' && parts.length >= 2) {
    page = <Detail id={parts[1]} />;
  } else if (parts[0] === 'collections' && parts.length === 1) {
    page = <Collections />;
  } else if (parts[0] === 'collections' && parts.length >= 2) {
    page = <CollectionDetail id={parts[1]} />;
  } else if (parts[0] === 'story') {
    page = <Story />;
  } else {
    page = <Home />;
  }

  return (
    <>
      <Nav />
      <div key={route.path}>{page}</div>

      <TweaksPanel>
        <TweakSection label="Background" />
        <TweakColor
          label="Page tone"
          value={t.bgColor}
          options={[
            '#f3efe7',
            '#faf8f3',
            '#ebe6db',
            '#e8e2d5',
            '#dcd4c2',
            '#d8ccb5',
          ]}
          onChange={(v) => setTweak('bgColor', v)}
        />
      </TweaksPanel>
    </>
  );
}
