import { useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const customIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Helper untuk menangkap event klik peta & memperbarui koordinat terpilih
function MapEventsHandler({ onSelectPosition }: { onSelectPosition: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      onSelectPosition(e.latlng);
    },
  });
  return null;
}

export function MapModal() {
  const defaultPosition: [number, number] = [-0.053977, 109.349761];
  const mapRef = useRef<L.Map | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number }>({
    lat: defaultPosition[0],
    lng: defaultPosition[1],
  });
  const [isCopied, setIsCopied] = useState(false);

  // Cek apakah marker sudah digeser dari posisi default
  const isMarkerMoved =
    selectedCoords.lat !== defaultPosition[0] ||
    selectedCoords.lng !== defaultPosition[1];

  // String format koordinat
  const coordString = `${selectedCoords.lat.toFixed(6)}, ${selectedCoords.lng.toFixed(6)}`;

  // Link langsung ke Google Maps
  const googleMapsUrl = `https://www.google.com/maps?q=${selectedCoords.lat},${selectedCoords.lng}`;

  // Fungsi menyalin koordinat ke clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coordString);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Gagal menyalin:', err);
    }
  };

  // Fungsi reset marker dan kamera peta ke posisi awal
  const handleReset = () => {
    setSelectedCoords({
      lat: defaultPosition[0],
      lng: defaultPosition[1],
    });
    mapRef.current?.flyTo(defaultPosition, 14, { duration: 0.6 });
  };

  return (
    <div className="w-full h-full">
      {/* Peta Ringkas Utama (Preview) */}
      <div
        className="relative w-full h-full cursor-pointer group isolate"
        onClick={() => setIsModalOpen(true)}
      >
        <MapContainer
          center={defaultPosition}
          zoom={13}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={defaultPosition} icon={customIcon} />
        </MapContainer>

        {/* Overlay hover (tanpa teks di tengah) */}
        <div className="absolute inset-0 z-500 bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none" />

        {/* Label kecil di atas border (box) */}
        <span className="absolute top-2 left-1/2 -translate-x-1/2 z-500 px-2 py-0.5 text-[10px] font-semibold text-white bg-black/60 rounded-md backdrop-blur-sm whitespace-nowrap pointer-events-none">
          Klik untuk memperbesar peta 🔍
        </span>
      </div>

      {/* MODAL PETA BESAR (90vw x 80vh) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-9999 bg-black/70 flex items-center justify-center p-4">
          <div className="relative w-[90vw] h-[80vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">

            {/* Header Modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Eksplorasi Lokasi</h2>
                <p className="text-xs text-gray-500">Klik area peta untuk menentukan titik koordinat</p>
              </div>

              {/* Tombol Close */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            {/* Container Peta */}
            <div className="relative flex-1 w-full h-full">
              {/* Tombol Reset (Hanya muncul jika marker digeser) */}
              {isMarkerMoved && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="absolute top-3 right-3 z-1000 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white/95 hover:bg-gray-100 border border-gray-300 rounded-lg shadow-md backdrop-blur-sm transition-all cursor-pointer"
                >
                  <span>↺</span>
                  <span>Reset Lokasi</span>
                </button>
              )}

              <MapContainer
                ref={mapRef}
                center={[selectedCoords.lat, selectedCoords.lng]}
                zoom={14}
                scrollWheelZoom={true}
                style={{ width: '100%', height: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapEventsHandler
                  onSelectPosition={(latlng) => setSelectedCoords({ lat: latlng.lat, lng: latlng.lng })}
                />

                <Marker position={[selectedCoords.lat, selectedCoords.lng]} icon={customIcon} />
              </MapContainer>
            </div>

            {/* Footer Koordinat & Aksi */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-t bg-gray-50">
              <div className="text-xs font-mono text-gray-700">
                Koordinat: <span className="font-semibold">{coordString}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {isCopied ? 'Tersalin ✓' : 'Salin Koordinat'}
                </button>

                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Buka di Google Maps ↗
                </a>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}