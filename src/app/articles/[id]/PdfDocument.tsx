'use client'
import React from 'react'
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import type { Article } from '@/types/database'

Font.register({
  family: 'NotoSans',
  fonts: [
    { src: '/fonts/NotoSans-Regular.ttf', fontWeight: 'normal' },
    { src: '/fonts/NotoSans-Bold.ttf', fontWeight: 'bold' },
  ],
})

function clean(text: string): string {
  return text
    .replace(/\n[A-Z][A-Z_0-9]*:[\s\S]*/g, '')
    .replace(/^[A-Z][A-Z_0-9]*:\s*/g, '')
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([\s\S]+?)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-•]\s+/gm, '')
    .trim()
}

interface Props {
  article: Article
  size?: number
  spacing?: number
}

export default function PdfDocument({ article, size = 12, spacing = 1.5 }: Props) {
  const styles = StyleSheet.create({
    page: {
      fontFamily: 'NotoSans',
      paddingTop: 50,
      paddingBottom: 72,
      paddingHorizontal: 68,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 26,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#e5e7eb',
    },
    logoBox: {
      width: 20,
      height: 20,
      backgroundColor: '#2563eb',
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 7,
    },
    logoLetter: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: 'bold',
    },
    siteName: {
      fontSize: 9,
      color: '#6b7280',
      fontWeight: 'bold',
    },
    title: {
      fontSize: size + 6,
      fontWeight: 'bold',
      marginBottom: 18,
      lineHeight: 1.3,
      color: '#111827',
    },
    abstractLabel: {
      fontSize: size - 1,
      fontWeight: 'bold',
      color: '#6b7280',
      marginBottom: 5,
    },
    abstractBox: {
      borderLeftWidth: 3,
      borderLeftColor: '#2563eb',
      paddingLeft: 12,
      paddingVertical: 8,
      marginBottom: 18,
      backgroundColor: '#f9fafb',
    },
    abstractText: {
      fontSize: size - 1,
      color: '#4b5563',
      lineHeight: spacing,
    },
    sectionHeading: {
      fontSize: size + 2,
      fontWeight: 'bold',
      color: '#111827',
      marginTop: 16,
      marginBottom: 7,
    },
    paragraph: {
      fontSize: size,
      color: '#374151',
      lineHeight: spacing,
      marginBottom: 5,
    },
    refsLabel: {
      fontSize: size - 1,
      fontWeight: 'bold',
      color: '#6b7280',
      marginTop: 18,
      marginBottom: 7,
    },
    refItem: {
      fontSize: size - 2,
      color: '#6b7280',
      lineHeight: 1.4,
      marginBottom: 3,
    },
    footer: {
      position: 'absolute',
      bottom: 26,
      left: 68,
      right: 68,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    footerLogo: {
      fontSize: 8,
      color: '#9ca3af',
    },
    footerPage: {
      fontSize: 8,
      color: '#9ca3af',
    },
  })

  return (
    <Document title={article.title} author="ForStudents.online">
      <Page size="A4" style={styles.page}>
        {/* Logo header on every page */}
        <View style={styles.header} fixed>
          <View style={styles.logoBox}>
            <Text style={styles.logoLetter}>F</Text>
          </View>
          <Text style={styles.siteName}>ForStudents.online</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{article.title}</Text>

        {/* Abstract */}
        {!!article.abstract && (
          <View>
            <Text style={styles.abstractLabel}>АННОТАЦИЯ</Text>
            <View style={styles.abstractBox}>
              <Text style={styles.abstractText}>{clean(article.abstract)}</Text>
            </View>
          </View>
        )}

        {/* Sections */}
        {(article.content ?? []).map((section, i) => (
          <View key={i}>
            <Text style={styles.sectionHeading}>{clean(section.heading)}</Text>
            {clean(section.content).split('\n\n').filter(p => p.trim()).map((para, j) => (
              <Text key={j} style={styles.paragraph}>{para}</Text>
            ))}
          </View>
        ))}

        {/* Conclusion */}
        {!!article.conclusion && (
          <View>
            <Text style={styles.sectionHeading}>Заключение</Text>
            {clean(article.conclusion).split('\n\n').filter(p => p.trim()).map((para, i) => (
              <Text key={i} style={styles.paragraph}>{para}</Text>
            ))}
          </View>
        )}

        {/* References */}
        {(article.refs?.length ?? 0) > 0 && (
          <View>
            <Text style={styles.refsLabel}>СПИСОК ЛИТЕРАТУРЫ</Text>
            {(article.refs ?? []).map((ref, i) => (
              <Text key={i} style={styles.refItem}>{i + 1}. {ref}</Text>
            ))}
          </View>
        )}

        {/* Footer with logo + page numbers on every page */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerLogo}>ForStudents.online</Text>
          <Text style={styles.footerPage} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
