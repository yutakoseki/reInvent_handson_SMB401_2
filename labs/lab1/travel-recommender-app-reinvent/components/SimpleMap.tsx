import { useState, useMemo, useRef, useEffect } from 'react';
import { Marker, Popup, Source, Layer } from 'react-map-gl';
import { MapView } from '@aws-amplify/ui-react-geo';
import type { MapRef } from 'react-map-gl';
import '@aws-amplify/ui-react/styles.css';
import '@aws-amplify/ui-react-geo/styles.css';

// Types
interface TravelDestination {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  order: number;
  notes?: string;
  highlights?: string[];
}

interface SimpleMapProps {
  destinations?: TravelDestination[];
  height?: string;
}

// Mock destinations for testing
const mockJapanDestinations: TravelDestination[] = [
  {
    id: '1',
    name: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    order: 1,
    notes: 'The capital of Japan, a vibrant metropolis where tradition and technology merge into a unique experience.',
    highlights: [
      'Exploration of Kabukicho and Shibuya districts',
      'Visit to the Ghibli Museum and VR experience at TeamLab Borderless',
      'Tsukiji Market and technology tour in Akihabara',
      'Senso-ji Temple in Asakusa and Meiji Shrine',
      'Traditional onsen and Robot Restaurant'
    ]
  },
  {
    id: '2',
    name: 'Kyoto',
    country: 'Japan',
    latitude: 35.0115754,
    longitude: 135.7681441,
    order: 2,
    notes: 'The ancient imperial capital, heart of Japanese tradition with historic temples, ryokans, and tea ceremonies.',
    highlights: [
      'Stay in a traditional ryokan',
      'Arashiyama Bamboo Forest and Kinkaku-ji (Golden Pavilion)',
      'Nijo Castle and Gion district',
      'Tea ceremony and kaiseki dinner',
      'Kiyomizu-dera and Fushimi Inari with its thousands of torii gates',
      'Sushi-making class'
    ]
  },
  {
    id: '3',
    name: 'Okinawa',
    country: 'Japan',
    latitude: 26.5707754,
    longitude: 128.0255901,
    order: 3,
    notes: 'Japanese tropical paradise, famous for scuba diving and the unique culture of the Ryukyu Islands.',
    highlights: [
      'Diving in the coral reefs of Ishigaki',
      'Snorkeling with sea turtles',
      'Diving with giant manta rays and exploring marine caves',
      'Shuri Castle and Sesoko Beach',
      'Okinawan culinary specialties'
    ]
  },
  {
    id: '4',
    name: 'Osaka',
    country: 'Japan',
    latitude: 34.6937,
    longitude: 135.5023,
    order: 4,
    notes: 'Japan\'s kitchen, famous for street food and lively atmosphere, with easy access to Nara.',
    highlights: [
      'Osaka Castle and shopping in Dotonbori',
      'Traditional Japanese street food',
      'Excursion to Nara Park with free-roaming deer',
      'Visit to Todai-ji Temple'
    ]
  }
];


// Enhanced circular marker component - simplified like Amplify-maps
function CircularMarker({ destination, onClick }: { 
  destination: TravelDestination; 
  onClick: () => void;
}) {
  return (
    <Marker
      latitude={destination.latitude}
      longitude={destination.longitude}
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick();
      }}
    >
      <div
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          border: '3px solid white',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '16px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          cursor: 'pointer',
          boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.15)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(37, 99, 235, 0.6)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.4)';
        }}
      >
        {destination.order}
        {/* Subtle pulse effect */}
        <div
          style={{
            position: 'absolute',
            top: '-3px',
            left: '-3px',
            right: '-3px',
            bottom: '-3px',
            borderRadius: '50%',
            background: 'rgba(37, 99, 235, 0.2)',
            animation: 'pulse 2s infinite',
            zIndex: -1,
          }}
        />
      </div>
    </Marker>
  );
}

// Premium popup component - COMPACT VERSION
function DestinationPopup({ destination, onClose }: { destination: TravelDestination; onClose: () => void }) {
  return (
    <Popup
      latitude={destination.latitude}
      longitude={destination.longitude}
      offset={{ bottom: [0, -45] }}
      onClose={onClose}
      closeButton={true}
      closeOnClick={false}
      maxWidth="240px"
      className="travel-popup"
    >
      <div style={{
        padding: '0',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        borderRadius: '8px',
        overflow: 'hidden',
        minWidth: '220px',
        maxWidth: '230px'
      }}>
        {/* Compact Header */}
        <div style={{
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          padding: '12px',
          color: 'white',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <h3 style={{
                margin: '0 0 2px 0',
                fontSize: '14px',
                fontWeight: '700'
              }}>
                {destination.name}
              </h3>
              <p style={{
                margin: '0',
                fontSize: '11px',
                opacity: '0.9'
              }}>
                {destination.country}
              </p>
            </div>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '12px'
            }}>
              {destination.order}
            </div>
          </div>
        </div>

        {/* Compact Content */}
        <div style={{ padding: '12px' }}>
          {/* Compact Step Indicator */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#eff6ff',
            padding: '3px 8px',
            borderRadius: '12px',
            marginBottom: '8px',
            border: '1px solid #dbeafe'
          }}>
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#2563eb',
              marginRight: '6px'
            }} />
            <span style={{
              color: '#2563eb',
              fontWeight: '600',
              fontSize: '10px',
              textTransform: 'uppercase'
            }}>
              Destination {destination.order}
            </span>
          </div>

          {/* Compact Notes */}
          {destination.notes && (
            <p style={{
              margin: '0 0 8px 0',
              color: '#374151',
              fontSize: '11px',
              lineHeight: '1.4'
            }}>
              {destination.notes.length > 80 ? `${destination.notes.substring(0, 80)}...` : destination.notes}
            </p>
          )}

          {/* Compact Highlights */}
          {destination.highlights && destination.highlights.length > 0 && (
            <div>
              <h4 style={{
                margin: '0 0 6px 0',
                color: '#1f2937',
                fontSize: '11px',
                fontWeight: '600'
              }}>
                ✨ Must visit:
              </h4>
              {destination.highlights.slice(0, 2).map((highlight, index) => (
                <div key={index} style={{
                  padding: '4px 6px',
                  background: '#f9fafb',
                  borderRadius: '4px',
                  borderLeft: '2px solid #2563eb',
                  marginBottom: '4px'
                }}>
                  <span style={{
                    color: '#6b7280',
                    fontSize: '10px',
                    lineHeight: '1.3'
                  }}>
                    {highlight.length > 50 ? `${highlight.substring(0, 50)}...` : highlight}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Popup>
  );
}

export default function SimpleMap({ 
  destinations = mockJapanDestinations, 
  height = '500px'
}: SimpleMapProps) {
  const [selectedDestination, setSelectedDestination] = useState<TravelDestination | null>(null);
  const mapRef = useRef<MapRef>(null);

  // Start with Step 1 (Tokyo) as initial center
  const initialViewState = useMemo(() => {
    const step1 = destinations.find(dest => dest.order === 1);
    if (step1) {
      return {
        latitude: step1.latitude,
        longitude: step1.longitude,
        zoom: 6
      };
    }
    // Fallback to Tokyo
    return { 
      latitude: 35.6762, 
      longitude: 139.6503, 
      zoom: 6 
    };
  }, [destinations]);

  // FIXED: Manual center calculation with southward adjustment
  useEffect(() => {
    if (!mapRef.current || destinations.length === 0) return;

    const timer = setTimeout(() => {
      const map = mapRef.current?.getMap();
      if (map) {
        // Calculate bounds of all destinations
        const lngs = destinations.map(dest => dest.longitude);
        const lats = destinations.map(dest => dest.latitude);
        
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        
        // Calculate TRUE geometric center
        const geometricCenterLng = (minLng + maxLng) / 2;
        const geometricCenterLat = (minLat + maxLat) / 2;
        
        // VISUAL CENTER ADJUSTMENT for Japan
        // Japan's visual center is south of geometric center due to its shape
        const latSpread = maxLat - minLat;
        const southwardOffset = latSpread * 0.15; // Move center 15% south
        
        const visualCenterLng = geometricCenterLng;
        const visualCenterLat = geometricCenterLat - southwardOffset;
        
        // Calculate appropriate zoom based on spread
        const lngSpread = maxLng - minLng;
        const maxSpread = Math.max(lngSpread, latSpread);
        
        let zoom = 6;
        if (maxSpread > 5) zoom = 4;
        else if (maxSpread > 3) zoom = 5;
        else if (maxSpread > 2) zoom = 5.5;
        else if (maxSpread > 1) zoom = 6;
        else zoom = 6.5;
        
        // Use flyTo for precise control instead of fitBounds
        map.flyTo({
          center: [visualCenterLng, visualCenterLat],
          zoom: zoom,
          duration: 1500
        });

        console.log('🎯 Geometric Center: [' + geometricCenterLng.toFixed(4) + ', ' + geometricCenterLat.toFixed(4) + ']');
        console.log('🎯 Visual Center (adjusted): [' + visualCenterLng.toFixed(4) + ', ' + visualCenterLat.toFixed(4) + ']');
        console.log('🎯 Southward offset: ' + southwardOffset.toFixed(4) + '°');
        console.log('🎯 Zoom level: ' + zoom);
        console.log('🎯 Destinations spread: ' + maxSpread.toFixed(3) + '°');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [destinations]);

  // Route data for connecting destinations
  const routeData = useMemo(() => {
    if (destinations.length < 2) return null;
    
    const sortedDestinations = [...destinations].sort((a, b) => a.order - b.order);
    
    return {
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates: sortedDestinations.map(dest => [dest.longitude, dest.latitude])
      }
    };
  }, [destinations]);

  // Enhanced route line style
  const routeLayerStyle = {
    id: 'route',
    type: 'line' as const,
    paint: {
      'line-color': '#2563eb',
      'line-width': 4,
      'line-opacity': 0.8,
      'line-dasharray': [3, 2] // Slightly longer dashes for elegance
    },
    layout: {
      'line-join': 'round' as const,
      'line-cap': 'round' as const
    }
  };

  if (!destinations.length) {
    return (
      <div style={{ 
        height, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
        borderRadius: '12px',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
          <p style={{ color: '#6b7280', fontSize: '16px', margin: '0' }}>
            No destinations to display
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Add CSS for pulse animation */}
      <style jsx>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.3;
          }
          100% {
            transform: scale(1);
            opacity: 0.7;
          }
        }
        
        .travel-popup .maplibregl-popup-content {
          padding: 0 !important;
          border-radius: 8px !important;
          box-shadow: 0 12px 24px rgba(0,0,0,0.15) !important;
          max-width: 240px !important;
        }
        
        .travel-popup .maplibregl-popup-close-button {
          width: 20px !important;
          height: 20px !important;
          border-radius: 50% !important;
          background: rgba(255, 255, 255, 0.9) !important;
          color: #2563eb !important;
          font-size: 12px !important;
          font-weight: bold !important;
          border: 1px solid rgba(37, 99, 235, 0.2) !important;
          top: 8px !important;
          right: 8px !important;
          transition: all 0.2s ease !important;
        }
        
        .travel-popup .maplibregl-popup-close-button:hover {
          background: #2563eb !important;
          color: white !important;
          transform: scale(1.1) !important;
        }
      `}</style>
      
      <div style={{ 
        height, 
        width: '100%', 
        borderRadius: '12px', 
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        border: '1px solid rgba(0,0,0,0.05)'
      }}>
        <MapView 
          ref={mapRef}
          initialViewState={initialViewState}
        >
          {/* Enhanced route line */}
          {routeData && (
            <Source id="route" type="geojson" data={routeData}>
              <Layer {...routeLayerStyle} />
            </Source>
          )}

          {/* Premium destination markers */}
          {destinations.sort((a, b) => a.order - b.order).map((destination) => (
            <CircularMarker
              key={destination.id}
              destination={destination}
              onClick={() => setSelectedDestination(destination)}
            />
          ))}

          {/* Premium popup */}
          {selectedDestination && (
            <DestinationPopup
              destination={selectedDestination}
              onClose={() => setSelectedDestination(null)}
            />
          )}
        </MapView>
      </div>
    </>
  );
}