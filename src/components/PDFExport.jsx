import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import React from 'react';

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        padding: 30
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1
    },
    title: {
        fontSize: 24,
        marginBottom: 20
    },
    subtitle: {
        fontSize: 18,
        marginBottom: 10
    },
    text: {
        fontSize: 12,
        marginBottom: 5
    },
    table: {
        display: 'table',
        width: 'auto',
        marginBottom: 10
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        borderBottomStyle: 'solid'
    },
    tableCell: {
        padding: 5,
        fontSize: 10
    }
});

const ProductHistoryDocument = ({ product, history, certificates }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.section}>
                <Text style={styles.title}>Product History Report</Text>
                <Text style={styles.subtitle}>Product Details</Text>
                <Text style={styles.text}>ID: {product.id}</Text>
                <Text style={styles.text}>Name: {product.name}</Text>
                <Text style={styles.text}>Origin: {product.origin}</Text>
                <Text style={styles.text}>Current Status: {product.status}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.subtitle}>Transaction History</Text>
                <View style={styles.table}>
                    {history.map((entry, index) => (
                        <View style={styles.tableRow} key={index}>
                            <Text style={styles.tableCell}>{entry.timestamp}</Text>
                            <Text style={styles.tableCell}>{entry.action}</Text>
                            <Text style={styles.tableCell}>{entry.location}</Text>
                            <Text style={styles.tableCell}>{entry.actor}</Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.subtitle}>Certifications</Text>
                {certificates.map((cert, index) => (
                    <View key={index}>
                        <Text style={styles.text}>Type: {cert.type}</Text>
                        <Text style={styles.text}>Issuer: {cert.issuer}</Text>
                        <Text style={styles.text}>Valid Until: {cert.validUntil}</Text>
                    </View>
                ))}
            </View>
        </Page>
    </Document>
);

export const PDFExport = ({ product }) => (
    <PDFDownloadLink
        document={<ProductHistoryDocument
            product={product}
            history={product.history || []}
            certificates={product.certificates || []}
        />}
        fileName={`product-history-${product.id}.pdf`}
        className="bg-agri-green text-white px-4 py-2 rounded-lg hover:bg-agri-dark transition-colors"
    >
        {({ loading }) => (loading ? 'Generating PDF...' : 'Download PDF')}
    </PDFDownloadLink>
);

export default PDFExport;