"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

type Position = {
  lat: number;
  lng: number;
};

type AddressMapProps = {
  selectedPosition: Position | null;
  onSelectPosition: (position: Position) => void;
};

const defaultCenter: Position = {
  lat: 32.4279,
  lng: 53.688,
};

function MapClickHandler({
  onSelectPosition,
}: {
  onSelectPosition: (position: Position) => void;
}) {
  useMapEvents({
    click(event) {
      onSelectPosition({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return null;
}

function MapController({
  position,
}: {
  position: Position | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lng], 16, {
        duration: 1,
      });
    }
  }, [position, map]);

  return null;
}

export default function AddressMap({
  selectedPosition,
  onSelectPosition,
}: AddressMapProps) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: "nihan-map-marker",
        html: `
          <div style="
            width: 30px;
            height: 30px;
            background: #526b42;
            border: 4px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 3px 12px rgba(0,0,0,.25);
          "></div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      }),
    []
  );

  function handleCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        onSelectPosition({
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setLocationError(
          "دریافت موقعیت انجام نشد. دسترسی موقعیت‌یابی مرورگر را بررسی کنید."
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
      }
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e5e1d8] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h3 className="font-black text-[#354832]">
            انتخاب موقعیت روی نقشه
          </h3>
          <p className="mt-1 text-xs text-[#85847d]">
            برای مشخص کردن محل تحویل، روی نقشه کلیک کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={locating}
          className="rounded-lg bg-[#526b42] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#405535] disabled:opacity-60"
        >
          {locating ? "در حال دریافت موقعیت..." : "موقعیت فعلی من"}
        </button>
      </div>

      <div className="relative z-0 h-[320px] w-full sm:h-[380px]">
        <MapContainer
          center={
            selectedPosition
              ? [selectedPosition.lat, selectedPosition.lng]
              : [defaultCenter.lat, defaultCenter.lng]
          }
          zoom={selectedPosition ? 16 : 5}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onSelectPosition={onSelectPosition} />
          <MapController position={selectedPosition} />

          {selectedPosition && (
            <Marker
              position={[
                selectedPosition.lat,
                selectedPosition.lng,
              ]}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend(event) {
                  const point = event.target.getLatLng();

                  onSelectPosition({
                    lat: point.lat,
                    lng: point.lng,
                  });
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      {locationError && (
        <p className="px-4 pt-3 text-xs text-red-600">
          {locationError}
        </p>
      )}

      <div className="p-4">
        {selectedPosition ? (
          <p className="text-xs leading-6 text-[#687F45]">
            موقعیت انتخاب شد؛ می‌توانید نشانگر را هم جابه‌جا کنید.
            <br />
            عرض جغرافیایی: {selectedPosition.lat.toFixed(6)}
            {" — "}
            طول جغرافیایی: {selectedPosition.lng.toFixed(6)}
          </p>
        ) : (
          <p className="text-xs text-[#85847d]">
            هنوز موقعیتی انتخاب نشده است.
          </p>
        )}
      </div>
    </div>
  );
}