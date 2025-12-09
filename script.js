class USMapLocator {
    constructor() {
        this.map = null;
        this.marker = null;
        this.stateLayer = null;
        this.searchButton = document.getElementById('searchButton');
        this.addressInput = document.getElementById('addressInput');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.stateInfo = document.getElementById('stateInfo');
        this.stateName = document.getElementById('stateName');
        this.addressText = document.getElementById('addressText');
        this.coordinates = document.getElementById('coordinates');

        this.init();
    }

    async init() {
        this.initMap();
        this.attachEventListeners();
        await this.loadUSStates();
    }

    initMap() {
        this.map = L.map('map', {
            center: [39.8283, -98.5795],
            zoom: 4
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(this.map);

        this.addMapStyles();
    }

    addMapStyles() {
        const existingStyle = document.querySelector('[data-map-style]');
        if (!existingStyle) {
            const style = document.createElement('style');
            style.dataset.mapStyle = 'true';
            style.textContent = `
                .leaflet-pane svg {
                    transition: all 0.3s ease;
                }
                .state-highlight {
                    animation: statePulse 2s infinite;
                }
                @keyframes statePulse {
                    0% {
                        stroke-width: 2;
                        stroke-opacity: 0.8;
                    }
                    50% {
                        stroke-width: 4;
                        stroke-opacity: 1;
                    }
                    100% {
                        stroke-width: 2;
                        stroke-opacity: 0.8;
                    }
                }
                .leaflet-marker-icon {
                    animation: markerBounce 0.6s ease-out;
                }
                @keyframes markerBounce {
                    0% {
                        transform: translateY(-100px) scale(0);
                    }
                    50% {
                        transform: translateY(0) scale(1.2);
                    }
                    70% {
                        transform: scale(0.95);
                    }
                    100% {
                        transform: scale(1);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    async loadUSStates() {
        try {
            const response = await fetch('https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json');
            const data = await response.json();

            this.stateLayer = L.geoJSON(data, {
            style: {
                color: '#64748b',
                weight: 2,
                opacity: 0.7,
                fillColor: '#64748b',
                fillOpacity: 0.2
            },
            onEachFeature: (feature, layer) => {
                layer.bindTooltip(`<strong>${feature.properties.name}</strong>`, {
                    permanent: false,
                    direction: 'center',
                    className: 'state-tooltip'
                });

                layer.on({
                    mouseover: (e) => {
                        if (!layer.isHighlighted) {
                            layer.setStyle({
                                fillOpacity: 0.4,
                                weight: 3,
                                color: '#2563eb'
                            });
                        }
                    },
                    mouseout: (e) => {
                        if (!layer.isHighlighted) {
                            layer.setStyle({
                                fillOpacity: 0.2,
                                weight: 2,
                                color: '#64748b'
                            });
                        }
                    }
                });
            }
        }).addTo(this.map);

        } catch (error) {
            console.error('加载州数据失败:', error);
            this.showNotification('加载地图数据失败，请刷新页面重试', 'error');
        }
    }

    attachEventListeners() {
        this.searchButton.addEventListener('click', () => this.searchAddress());
        this.addressInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchAddress();
            }
        });
    }

    async searchAddress() {
        const address = this.addressInput.value.trim();
        if (!address) {
            this.showNotification('请输入地址', 'error');
            return;
        }

        this.showLoading(true);

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)},US&limit=1`
            );
            const data = await response.json();

            if (data && data.length > 0) {
                const location = data[0];
                const lat = parseFloat(location.lat);
                const lon = parseFloat(location.lon);

                this.showLocation({ lat, lon }, address, location.display_name);
            } else {
                throw new Error('未找到该地址');
            }
        } catch (error) {
            console.error('搜索错误:', error);
            this.showNotification('地址搜索失败，请检查地址格式', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async showLocation({ lat, lon }, originalAddress, fullAddress) {
        this.addMarker(lat, lon, originalAddress);
        this.highlightState(lat, lon);

        this.stateName.textContent = '正在识别州...';
        this.addressText.textContent = originalAddress;
        this.coordinates.textContent = `坐标：${lat.toFixed(4)}°N, ${lon.toFixed(4)}°W`;
        this.showStateInfo(true);

        this.map.setView([lat, lon], 8, {
            animate: true,
            duration: 1.5,
            easeLinearity: 0.25
        });

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`
            );
            const data = await response.json();

            if (data && data.address) {
                const stateName = data.address.state;
                if (stateName) {
                    this.stateName.textContent = stateName;

                    this.map.setView([data.lat, data.lon], 10, {
                        animate: true,
                        duration: 1,
                        easeLinearity: 0.25
                    });
                } else {
                    const usState = this.getUSStateFromCoordinates(lat, lon);
                    this.stateName.textContent = usState || '未知州';
                }
            }
        } catch (error) {
            console.error('州识别失败:', error);
            const usState = this.getUSStateFromCoordinates(lat, lon);
            this.stateName.textContent = usState || '未知州';
        }
    }

    getUSStateFromCoordinates(lat, lon) {
        const stateBoundaries = {
            'California': { minLat: 32.5, maxLat: 42.0, minLon: -124.5, maxLon: -114.0 },
            'Texas': { minLat: 25.8, maxLat: 36.5, minLon: -106.6, maxLon: -93.5 },
            'Florida': { minLat: 24.5, maxLat: 31.0, minLon: -87.6, maxLon: -80.0 },
            'New York': { minLat: 40.5, maxLat: 45.0, minLon: -79.8, maxLon: -71.9 },
            'Illinois': { minLat: 37.0, maxLat: 42.5, minLon: -91.5, maxLon: -87.0 }
        };

        for (const [state, bounds] of Object.entries(stateBoundaries)) {
            if (lat >= bounds.minLat && lat <= bounds.maxLat &&
                lon >= bounds.minLon && lon <= bounds.maxLon) {
                return state;
            }
        }
        return null;
    }

    addMarker(lat, lon, address) {
        if (this.marker) {
            this.map.removeLayer(this.marker);
        }

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div class="marker-pin">📍</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 30]
        });

        this.marker = L.marker([lat, lon], {
            icon: customIcon,
            riseOnHover: true
        }).addTo(this.map);

        this.marker.bindPopup(`
            <div class="popup-content">
                <h4 style="margin: 0 0 8px 0; color: #1e293b;">📍 地址位置</h4>
                <p style="margin: 0; color: #64748b; font-size: 14px;">${address}</p>
            </div>
        `);

        setTimeout(() => {
            this.marker.openPopup();
        }, 1000);
    }

    highlightState(lat, lon) {
        if (!this.stateLayer) return;

        const closestState = this.findClosestState(lat, lon);
        if (closestState) {
            this.stateLayer.eachLayer((layer) => {
                if (layer.feature.properties.name === closestState.name) {
                    layer.setStyle({
                        fillColor: '#10b981',
                        fillOpacity: 0.6,
                        color: '#059669',
                        weight: 3
                    });
                    layer.isHighlighted = true;

                    setTimeout(() => {
                        this.showBoundingBox(layer, closestState.name);
                    }, 500);
                } else {
                    layer.setStyle({
                        fillColor: '#64748b',
                        fillOpacity: 0.2,
                        color: '#64748b',
                        weight: 2
                    });
                    layer.isHighlighted = false;
                }
            });
        }
    }

    findClosestState(lat, lon) {
        if (!this.stateLayer) return null;

        let closestState = null;
        let minDistance = Infinity;

        this.stateLayer.eachLayer((layer) => {
            const bounds = layer.getBounds();
            const center = bounds.getCenter();
            const distance = Math.sqrt(
                Math.pow(lat - center.lat, 2) + Math.pow(lon - center.lng, 2)
            );

            if (distance < minDistance) {
                minDistance = distance;
                closestState = {
                    layer: layer,
                    name: layer.feature.properties.name,
                    bounds: bounds
                };
            }
        });

        return closestState;
    }

    showBoundingBox(layer, stateName) {
        const bounds = layer.getBounds();

        const rectangle = L.rectangle(bounds, {
            color: '#ef4444',
            weight: 3,
            opacity: 0.8,
            fill: false,
            dashArray: '10, 10'
        }).addTo(this.map);

        L.tooltip()
            .setLatLng(bounds.getCenter())
            .setContent(`<strong>${stateName}</strong>`)
            .addTo(this.map);

        setTimeout(() => {
            this.map.removeLayer(rectangle);
        }, 3000);
    }

    showLoading(show) {
        this.searchButton.classList.toggle('loading', show);
        this.loadingOverlay.classList.toggle('show', show);
    }

    showStateInfo(show) {
        this.stateInfo.classList.toggle('show', show);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            background: type === 'error' ? '#ef4444' : '#10b981',
            color: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            fontWeight: '600'
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new USMapLocator();
});