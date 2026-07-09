import React from 'react';

const Tooltip = ({ type = 'bar', colors, bar, group, renderKeys = [] }) => {
    switch (type) {
        case 'bar':
            return <Bar colors={colors} bar={bar} />;
        case 'group':
            return <Group colors={colors} group={group} renderKeys={renderKeys} />;
        default:
            return null;
    }
};

// Formats number:
// - If integer, show as-is (e.g. 5)
// - If float, show with 2 decimal places (e.g. 5.23)
const formatValue = (value) => {
    const num = Number(value);
    if (isNaN(num)) return value; // fallback for non-numeric

    return Number.isInteger(num) ? num : num.toFixed(2);
};

const Bar = ({ colors, bar }) => (
    <div
        style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'start',
            alignItems: 'start',
            width: 'fit-content',
            padding: '6px',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e2e2'
        }}
    >
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', height: 30 }}>
            <div style={{ height: 10, width: 10, borderRadius: '3px', backgroundColor: colors[bar.key] }} />
            <p>{bar.key}: {formatValue(bar.value)}</p>
        </div>
    </div>
);

const Group = ({ colors, group, renderKeys }) => (
    <div
        style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'start',
            alignItems: 'start',
            width: 'fit-content',
            padding: '6px',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e2e2'
        }}
    >
        {renderKeys.map((key) => (
            <div key={key} style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', height: 30 }}>
                <div style={{ height: 10, width: 10, borderRadius: '3px', backgroundColor: colors[key] }} />
                <p>{key}: {formatValue(group[key])}</p>
            </div>
        ))}
    </div>
);

export default Tooltip;
