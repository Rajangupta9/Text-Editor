import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';

const GeoMap = ({ countryData, worldData = null, type = "default" }) => {

	const containerRef = useRef();
	const svgRef = useRef();
	const [dimensions, setDimensions] = useState({ width: 0, height: 0 });


	useEffect(() => {
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			setDimensions({ width, height });
		});
		if (containerRef.current) {
			observer.observe(containerRef.current);
		}
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		const { width, height } = dimensions;
		if (width === 0 || height === 0) return;
		if (!worldData) return

		const svg = d3.select(svgRef.current);
		svg.selectAll('*').remove();

		svg.attr('width', width)
			.attr('height', height)
			.attr('viewBox', `0 0 ${width} ${height}`)
			.attr('preserveAspectRatio', 'xMidYMid meet');

		const mapGroup = svg.append('g').attr('class', 'map-group');

		let tooltip = d3.select('body').select('.d3-tooltip');
		if (tooltip.empty()) {
			tooltip = d3.select('body')
				.append('div')
				.attr('class', 'd3-tooltip')
				.style('position', 'absolute')
				.style('background', '#fff')
				.style('padding', '8px 12px')
				.style('border', '1px solid #ccc')
				.style('border-radius', '4px')
				.style('box-shadow', '0 2px 6px rgba(0,0,0,0.15)')
				.style('pointer-events', 'none')
				.style('opacity', 0)
				.style('font-size', '14px');
		}

		const countries = worldData.features;
		const projection = d3.geoEquirectangular().fitSize([width, height], {
			type: 'FeatureCollection',
			features: countries,
		});
		const pathGenerator = d3.geoPath().projection(projection);
		const dataMap = new Map(countryData.map(d => [String(d.id), d]));

		if (type === "default") {
			const colorScale = d3.scaleSequential(d3.interpolateYlOrRd).domain([0, 1]);

			mapGroup.append('g')
				.selectAll('path')
				.data(countries)
				.join('path')
				.attr('d', pathGenerator)
				.attr('fill', d => {
					const data = dataMap.get(String(d.id));
					return data ? colorScale(data.value) : '#eee';
				})
				.attr('stroke', '#aaa')
				.attr('stroke-width', 0.5)
				.on('mouseover', (event, d) => {
					const data = dataMap.get(String(d.id));
					d3.select(event.currentTarget)
						.attr('fill', data ? d3.color(colorScale(data.value)).darker(1) : '#ccc');

					if (data) {
						tooltip.transition().duration(200).style('opacity', 0.95);
						tooltip.html(`<strong>${data.name}</strong><br/>Count: ${data.count}<br/>`)
							.style('left', `${event.pageX + 10}px`)
							.style('top', `${event.pageY - 28}px`);
					}
				})
				.on('mousemove', event => {
					tooltip.style('left', `${event.pageX + 10}px`).style('top', `${event.pageY - 28}px`);
				})
				.on('mouseout', (event, d) => {
					const data = dataMap.get(String(d.id));
					d3.select(event.currentTarget)
						.attr('fill', data ? colorScale(data.value) : '#eee');

					tooltip.transition().duration(300).style('opacity', 0);
				});
		} else if (type === "pinned") {
			mapGroup.append('g')
				.selectAll('path')
				.data(countries)
				.join('path')
				.attr('d', pathGenerator)
				.attr('fill', '#eee')
				.attr('stroke', '#aaa')
				.attr('stroke-width', 0.5);

			const pinsGroup = mapGroup.append('g').attr('class', 'pins-group');

			const pinSize = 12;  // scale factor
			const dropletPath = "M0,-10 C5,-10 5,-5 0,0 C-5,-5 -5,-10 0,-10 Z";

			pinsGroup.selectAll('path')
				.data(countries.filter(d => dataMap.has(String(d.id))))
				.join('path')
				.attr('d', dropletPath)
				.attr('transform', d => {
					const [x, y] = pathGenerator.centroid(d);
					return `translate(${x},${y}) scale(${pinSize / 20})`; // scale path to desired size
				})
				.attr('fill', '#1E90FF')        // blue water droplet color
				.attr('stroke', '#fff')
				.attr('stroke-width', 1.5)
				.style('cursor', 'pointer')
				.on('mouseover', (event, d) => {
					const data = dataMap.get(String(d.id));
					d3.select(event.currentTarget).attr('fill', '#104E8B');  // darker blue on hover
					if (data) {
						tooltip.transition().duration(200).style('opacity', 0.95);
						tooltip.html(`<strong>${data.name}</strong><br/>Count: ${data.count}<br/>`)
							.style('left', `${event.pageX + 10}px`)
							.style('top', `${event.pageY - 28}px`);
					}
				})
				.on('mousemove', event => {
					tooltip.style('left', `${event.pageX + 10}px`).style('top', `${event.pageY - 28}px`);
				})
				.on('mouseout', event => {
					d3.select(event.currentTarget).attr('fill', '#1E90FF');
					tooltip.transition().duration(300).style('opacity', 0);
				});

		}

		const zoom = d3.zoom()
			.scaleExtent([1, 8])
			.on('zoom', (event) => {
				const transform = event.transform;
				const mapWidth = width * transform.k;
				const mapHeight = height * transform.k;

				const minX = Math.min(0, width - mapWidth);
				const minY = Math.min(0, height - mapHeight);

				const clampedX = Math.max(minX, Math.min(0, transform.x));
				const clampedY = Math.max(minY, Math.min(0, transform.y));

				const clampedTransform = d3.zoomIdentity
					.translate(clampedX, clampedY)
					.scale(transform.k);

				mapGroup.attr('transform', clampedTransform);
			});

		const handleWheel = e => {
			if (containerRef.current && containerRef.current.contains(e.target)) {
				e.preventDefault();
			}
		};

		svg.call(zoom);
		document.addEventListener('wheel', handleWheel, { passive: false });

		return () => {
			tooltip.remove()
			document.removeEventListener('wheel', handleWheel);
		};
	}, [countryData, type, dimensions, worldData]);


	return (
		<div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
			<svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block' }} />
		</div>
	);
};

export default GeoMap;
