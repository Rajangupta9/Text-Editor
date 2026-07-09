import React, { useEffect, useState } from "react";
import GeoMap from "./GeoMap";
import StackedBarChart from "./StackedChart";
import Tooltip from "./Tooltip";
import PieChart from "./Piechart";
import LineChart from "./Linechart";
import AreaChart from "./Areachart";
import BubbleChart from "./Bubblechart";
import BarChart from "./Barchart";

import monthwise_data from '../../constant/monthwise_data.json';
import daywise_data from '../../constant/daywise_data.json';
import mapGeo from '../../constant/mapGeo.json';


const countryData = [
    { id: 356, name: "India", value: 0.12, count: 123 },
    { id: 826, name: "United Kingdom", value: 0.6, count: 87 },
    { id: 840, name: "United States", value: 0.7, count: 102 },
    { id: 250, name: "France", value: 0.5, count: 65 },
    { id: 124, name: "Canada", value: 0.4, count: 42 },
    { id: 276, name: "Germany", value: 0.68, count: 77 },
    { id: 392, name: "Japan", value: 0.73, count: 95 },
    { id: 36, name: "Australia", value: 0.59, count: 53 },
    { id: 156, name: "China", value: 0.62, count: 110 },
    { id: 643, name: "Russia", value: 0.51, count: 60 },
    { id: 76, name: "Brazil", value: 0.48, count: 72 },
    { id: 710, name: "South Africa", value: 0.43, count: 33 },
    { id: 724, name: "Spain", value: 0.56, count: 50 },
    { id: 380, name: "Italy", value: 0.49, count: 47 },
    { id: 578, name: "Norway", value: 0.61, count: 28 },
    { id: 752, name: "Sweden", value: 0.58, count: 34 },
    { id: 608, name: "Philippines", value: 0.37, count: 41 },
    { id: 360, name: "Indonesia", value: 0.42, count: 39 },
    { id: 764, name: "Thailand", value: 0.45, count: 36 },
    { id: 818, name: "Egypt", value: 0.35, count: 31 },
    { id: 566, name: "Nigeria", value: 0.31, count: 27 },
    { id: 704, name: "Vietnam", value: 0.40, count: 32 },
];


const colors = {
    Bounced: '#F59E0B',
    Clicks: '#0D9488',
    Opens: '#6D28D9',
}


const pieData = [
    { name: 'Smartphone', value: 50 },
    { name: 'Tablet', value: 20 },
    { name: 'Laptop', value: 30 },
    { name: 'Desktop', value: 15 },
    { name: 'Smartwatch', value: 10 },
    { name: 'TV', value: 40 },
    { name: 'Gaming Console', value: 25 },
    { name: 'E-reader', value: 35 },
    { name: 'Router', value: 45 },
    { name: 'Camera', value: 60 },
];

const pieColors = {
    Smartphone: '#F59E0B',
    Tablet: '#0D9488',
    Laptop: '#6D28D9',
    Desktop: '#E11D48',
    Smartwatch: '#8B5CF6',
    TV: '#D97706',
    'Gaming Console': '#14B8A6',
    'E-reader': '#334155',
    Router: '#EA580C',
    Camera: '#059669'
};




const Graphs = () => {


    const [barData, setBarData] = useState(monthwise_data);
    const [scrollMonth, setScrollMonth] = useState(null);
    const [worldData, setWorldData] = useState(null)

    const handleScroll = (month) => {
        setScrollMonth(month);
    };

    useEffect(() => {
        setWorldData(mapGeo);
    }, []);

    useEffect(() => {
        if (scrollMonth === null) return;

        if (scrollMonth === 'all') {
            setBarData(monthwise_data);
        } else {
            const monthData = daywise_data.filter(entry => entry.name.endsWith(scrollMonth));
            setBarData(monthData);
        }
    }, [scrollMonth]);

    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ height: 500, width: 700, border: '1px solid black' }}>
                    <GeoMap countryData={countryData} worldData={worldData} type='default' />
                </div>
                <div style={{ height: 500, width: 700, border: '1px solid black' }}>
                    <GeoMap countryData={countryData} worldData={worldData} type='pinned' />
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ height: 500, width: '100%' }}>
                    <BarChart
                        id={1}
                        rawData={barData}
                        xFieldName={'name'}
                        barRadius={1}
                        barGap={0.1}
                        groupGap={0.2}
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={true}
                        direction='horizontal'
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                        onBarScroll={(data) => handleScroll(data)}
                        onZoomReset={(data) => handleScroll(data)}
                    />
                </div>
                <div style={{ height: 500, width: '100%' }}>
                    <BarChart
                        id={1}
                        rawData={barData}
                        xFieldName={'name'}
                        barRadius={1}
                        barGap={0.1}
                        groupGap={0.2}
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={true}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                        onBarScroll={(data) => handleScroll(data)}
                        onZoomReset={(data) => handleScroll(data)}
                    />
                </div>

                <div style={{ height: 500, width: '100%' }}>
                    <StackedBarChart
                        rawData={barData}
                        xFieldName="name"
                        colorScheme={colors}
                        showLegend={false}
                        direction="horizontal"
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>

                <div style={{ height: 500, width: '100%' }}>
                    <StackedBarChart
                        rawData={barData}
                        xFieldName="name"
                        stackType="percent"
                        colorScheme={colors}
                        // direction="horizontal"
                        showLegend={false}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ height: 500, width: 700 }}>
                    <LineChart
                        rawData={barData}
                        xFieldName={'name'}
                        barRadius={1}
                        barGap={0.1}
                        groupGap={0.2}
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={false}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>

                <div style={{ height: 500, width: '100%' }}>
                    <LineChart
                        // rawData={rawData}
                        rawData={barData}
                        xFieldName={'name'}
                        barRadius={1}
                        barGap={0.1}
                        groupGap={0.2}
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={false}
                        smoothLine={true}
                        stacked={true}
                        stackedType="normal"
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>

                <div style={{ height: 500, width: 700 }}>
                    <LineChart
                        rawData={barData}
                        xFieldName={'name'}
                        barRadius={1}
                        barGap={0.1}
                        groupGap={0.2}
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={false}
                        smoothLine={true}
                        stacked={true}
                        stackedType="percent"
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ height: 500, width: 700 }}>
                    <AreaChart
                        rawData={barData}
                        xFieldName="name"
                        showLegend={false}
                        showGridX={false}
                        colorScheme={colors}
                        stacked={false}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>
                <div style={{ height: 500, width: 700 }}>
                    <AreaChart
                        rawData={barData}
                        xFieldName="name"
                        showLegend={false}
                        showGridX={false}
                        colorScheme={colors}
                        stacked={true}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>
                <div style={{ height: 500, width: 700 }}>
                    <AreaChart
                        rawData={barData}
                        xFieldName="name"
                        showLegend={false}
                        showGridX={false}
                        colorScheme={colors}
                        stacked={true}
                        stackType="percent"
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>

            </div>

            <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ height: 500, width: 700 }}>
                    <BubbleChart
                        rawData={barData}
                        xFieldName="name"
                        showGridX={false}
                        colorScheme={colors}
                        showLegend={false}
                        tooltipRenderer={(bar, group, xFieldName) => {
                            delete group[xFieldName];
                            const renderKeys = Object.keys(group);
                            return <Tooltip type={'bar'} colors={colors} group={group} bar={bar} renderKeys={renderKeys} />
                        }}
                    />
                </div>

                <div style={{ height: 500, width: 800 }}>
                    <PieChart
                        rawData={pieData}
                        labelField="name"
                        valueField="value"
                        outerRadius={150}
                        innerRadius={100}
                        showLabels={true}
                        colorScheme={pieColors}
                        tooltipRenderer={(bar) => {
                            return <Tooltip type={'bar'} colors={pieColors} bar={bar} />
                        }}
                    />
                </div>
                <div style={{ height: 500, width: 600 }}>
                    <PieChart
                        rawData={pieData}
                        labelField="name"
                        valueField="value"
                        outerRadius={150}
                        showLabels={true}
                        showLegend={false}
                        colorScheme={pieColors}
                        tooltipRenderer={(bar) => {
                            return <Tooltip type={'bar'} colors={pieColors} bar={bar} />
                        }}
                    />

                </div>
            </div>
        </div>
    )
}

export default Graphs