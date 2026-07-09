import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import ReactDOM from 'react-dom/client';

const BubbleChart = ({
    rawData = [],
    xFieldName,
    margin = { top: 20, right: 30, bottom: 40, left: 60 },
    showGridX = true,
    showGridY = true,
    showLegend = true,
    colorScheme = {},
    tooltipRenderer = null,
}) => {
    const containerRef = useRef();
    const svgRef = useRef();
    const tooltipRef = useRef();
    const rootRef = useRef();
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setDimensions({ width, height });
        });
        if (containerRef.current) observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const { width, height } = dimensions;
        if (!width || !height || !rawData.length) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        const keys = Object.keys(rawData[0]).filter(k => k !== xFieldName);
        const color = d3.scaleOrdinal()
            .domain(keys)
            .range(keys.map(k => colorScheme[k] || d3.schemeTableau10[keys.indexOf(k) % 10]));

        const x0 = d3.scaleBand()
            .domain(rawData.map(d => d[xFieldName]))
            .range([0, chartWidth])
            .padding(0.4);

        const x1 = d3.scalePoint()
            .domain(keys)
            .range([-(x0.bandwidth() / 2), x0.bandwidth() / 2])
            .padding(0.5);

        const maxY = d3.max(rawData, d => d3.max(keys, k => d[k]));
        const y = d3.scaleLinear()
            .domain([0, maxY])
            .nice()
            .range([chartHeight, 0]);

        const radius = d3.scaleSqrt()
            .domain([0, maxY])
            .range([4, 20]);

        const chart = svg
            .attr('width', width)
            .attr('height', height)
            .append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Grid lines
        if (showGridY) {
            chart.append('g')
                .call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }
        if (showGridX) {
            chart.append('g')
                .attr('transform', `translate(0,${chartHeight})`)
                .call(d3.axisBottom(x0).tickSize(-chartHeight).tickFormat(''))
                .attr('stroke-opacity', 0.1)
                .attr('stroke-dasharray', '2,2');
        }

        // Draw bubbles
        rawData.forEach(d => {
            keys.forEach(key => {
                chart.append('circle')
                    .attr('cx', x0(d[xFieldName]) + x1(key))
                    .attr('cy', y(d[key]))
                    .attr('r', radius(d[key]))
                    .attr('fill', color(key))
                    .attr('opacity', 0.7)
                    .on('mouseover', (event) => {
                        const tooltipEl = tooltipRef.current;
                        const tooltipContent = tooltipRenderer?.({ key, value: d[key] }, d, xFieldName);

                        if (tooltipEl) {
                            const { left, top } = containerRef.current.getBoundingClientRect();
                            tooltipEl.style.left = `${event.pageX - left + 10}px`;
                            tooltipEl.style.top = `${event.clientY - top - 20}px`;
                            tooltipEl.style.opacity = 1;

                            if (React.isValidElement(tooltipContent)) {
                                if (!rootRef.current) rootRef.current = ReactDOM.createRoot(tooltipEl);
                                rootRef.current.render(tooltipContent);
                            } else {
                                tooltipEl.innerHTML = tooltipContent;
                            }
                        }
                    })
                    .on('mouseout', () => {
                        if (tooltipRef.current) tooltipRef.current.style.opacity = 0;
                    });
            });
        });

        // // Axes
        // chart.append('g')
        //     .attr('transform', `translate(0,${chartHeight})`)
        //     .call(d3.axisBottom(x0));

        // chart.append('g').call(d3.axisLeft(y));
        // X Axis with conditional label skipping
        const labelWidth = 100; // Estimated width of each label
        const maxLabels = Math.floor(chartWidth / labelWidth);
        const xTicks = rawData.map(d => d.name);
        const ticksToShow = xTicks.filter((_, index) => index % Math.max(1, Math.floor(xTicks.length / maxLabels)) === 0);

        chart.append('g')
            .attr('transform', `translate(0,${chartHeight})`)
            .attr('class', 'x-axis')
            .call(d3.axisBottom(x0).tickValues(ticksToShow))
            .selectAll('text')
            .style('font-size', '12px')
            .style('fill', 'black');

        // Y Axis
        chart.append('g')
            .attr('class', 'y-axis')
            .call(d3.axisLeft(y))
            .selectAll('text')
            .style('font-size', '12px')
            .style('fill', 'black');


        // Legend
        if (showLegend) {
            const legend = svg.append('g')
                .attr('transform', `translate(${width - margin.right - 100}, ${margin.top})`);
            keys.forEach((key, i) => {
                const row = legend.append('g').attr('transform', `translate(0, ${i * 20})`);
                row.append('circle')
                    .attr('r', 6)
                    .attr('cx', 6)
                    .attr('cy', 6)
                    .attr('fill', color(key));
                row.append('text')
                    .attr('x', 18)
                    .attr('y', 10)
                    .text(key)
                    .style('font-size', '12px');
            });
        }

    }, [dimensions, rawData, xFieldName, colorScheme, tooltipRenderer, showLegend, showGridX, showGridY, margin]);

    return (
        <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
            <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
            <div
                ref={tooltipRef}
                style={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    zIndex: 10,
                }}
            />
        </div>
    );
};

export default BubbleChart;
