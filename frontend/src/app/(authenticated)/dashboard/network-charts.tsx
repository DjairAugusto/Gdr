"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type ForceGraphComponent from "react-force-graph-2d";
import type { ForceGraphMethods } from "react-force-graph-2d";

import type { DashboardNetwork } from "@/lib/types";

import styles from "./network-charts.module.css";

type GraphNode = {
  id: number;
  name: string;
  group: number;
  degree: number;
  x?: number;
  y?: number;
};

type GraphLink = {
  source: number | string | GraphNode;
  target: number | string | GraphNode;
  weight?: number;
};

const ForceGraph = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => <div className={styles.loading} aria-hidden="true" />,
}) as typeof ForceGraphComponent;

function colorFor(group: number): string {
  return `hsl(${(group * 137.508) % 360} 48% 42%)`;
}

function endpointId(endpoint: number | string | { id: number }): number {
  return typeof endpoint === "object" ? endpoint.id : Number(endpoint);
}

function NetworkGraph({
  nodes,
  links,
  areas,
  showWeights = false,
}: {
  nodes: GraphNode[];
  links: GraphLink[];
  areas?: DashboardNetwork["areas"];
  showWeights?: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const graph = useRef<ForceGraphMethods<GraphNode, GraphLink>>();
  const [width, setWidth] = useState(0);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const height = Math.min(380, Math.max(280, Math.round(width * 0.62)));
  const graphData = useMemo(
    () => ({
      nodes: nodes.map((node) => ({ ...node })),
      links: links.map((link) => ({ ...link })),
    }),
    [nodes, links],
  );
  const highlightedNodes = useMemo(() => {
    const highlighted = new Set<number>();
    if (selectedNode === null) return highlighted;
    highlighted.add(selectedNode);
    links.forEach((link) => {
      if (endpointId(link.source) === selectedNode) highlighted.add(endpointId(link.target));
      if (endpointId(link.target) === selectedNode) highlighted.add(endpointId(link.source));
    });
    return highlighted;
  }, [links, selectedNode]);

  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver((entries) => {
      setWidth(Math.floor(entries[0].contentRect.width));
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width || nodes.length === 0) return;
    const frame = requestAnimationFrame(() => graph.current?.zoomToFit(250, 40));
    return () => cancelAnimationFrame(frame);
  }, [graphData, nodes.length, width]);

  return (
    <div
      ref={container}
      className={styles.graph}
      style={{ height }}
      role="img"
      aria-label={`Grafo com ${nodes.length} nós e ${links.length} conexões`}
    >
      {width > 0 && nodes.length > 0 && (
        <ForceGraph<GraphNode, GraphLink>
          ref={graph}
          width={width}
          height={height}
          graphData={graphData}
          backgroundColor="rgba(255,255,255,0)"
          minZoom={0.15}
          maxZoom={5}
          nodeLabel={() => ""}
          nodeColor={(node) => colorFor(node.group)}
          nodeVal={(node) => 3 + Math.min(10, Math.sqrt(node.degree) * 2)}
          linkColor={() => "#b9cbd3"}
          linkWidth={(link) => showWeights ? 1 + Math.min(4, Math.sqrt(link.weight ?? 1)) : 1}
          onNodeClick={(node) => setSelectedNode((current) => current === node.id ? null : node.id)}
          onBackgroundClick={() => setSelectedNode(null)}
          onEngineStop={() => graph.current?.zoomToFit(250, 40)}
          nodeCanvasObjectMode={() => "replace"}
          nodeCanvasObject={(node, context, zoom) => {
            const radius = (showWeights ? 7 : 4 + Math.min(4, Math.sqrt(node.degree))) / Math.sqrt(zoom);
            const isHighlighted = selectedNode === null || highlightedNodes.has(node.id);
            context.save();
            context.globalAlpha = isHighlighted ? 1 : 0.22;
            context.beginPath();
            context.arc(node.x ?? 0, node.y ?? 0, radius, 0, Math.PI * 2);
            context.fillStyle = colorFor(node.group);
            context.fill();
            if (selectedNode === node.id) {
              context.strokeStyle = "#173a4b";
              context.lineWidth = 2 / zoom;
              context.stroke();
            }
            if (showWeights || highlightedNodes.has(node.id) || zoom > 1.8) {
              context.font = `${11 / zoom}px sans-serif`;
              context.fillStyle = "#24495a";
              context.textAlign = "center";
              context.fillText(node.name, node.x ?? 0, (node.y ?? 0) + radius + 12 / zoom, 150 / zoom);
            }
            context.restore();
          }}
          linkCanvasObject={(link, context, zoom) => {
            if (!showWeights || link.weight === undefined ||
                typeof link.source !== "object" || typeof link.target !== "object") return;
            const source = link.source;
            const target = link.target;
            const focused = selectedNode === null ||
              endpointId(link.source) === selectedNode ||
              endpointId(link.target) === selectedNode;
            context.save();
            context.globalAlpha = focused ? 0.85 : 0.2;
            context.font = `${10 / zoom}px sans-serif`;
            context.textAlign = "center";
            context.fillStyle = "#24495a";
            context.fillText(
              String(link.weight),
              ((source.x ?? 0) + (target.x ?? 0)) / 2,
              ((source.y ?? 0) + (target.y ?? 0)) / 2 - 5 / zoom,
            );
            context.restore();
          }}
        />
      )}
      {nodes.length === 0 && <p className={styles.empty}>Nenhum item disponível.</p>}
      {showWeights && nodes.length > 0 && links.length === 0 && (
        <p className={styles.graphNote}>Ainda não há conexões entre áreas.</p>
      )}
      {areas && areas.length > 0 && (
        <ul className={styles.areaLegend} aria-label="Legenda das áreas">
          {areas.filter((area) => nodes.some((node) => node.group === area.id)).map((area) => (
            <li key={area.id}>
              <span style={{ backgroundColor: colorFor(area.id) }} aria-hidden="true" />
              {area.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NetworkCharts({ data }: { data: DashboardNetwork }) {
  const assetNodes = useMemo(() => data.assets.map((asset) => ({
    id: asset.id,
    name: asset.name,
    group: asset.area_id,
    degree: asset.connection_count,
  })), [data.assets]);
  const areaNodes = useMemo(() => data.areas.map((area) => ({
    id: area.id,
    name: area.name,
    group: area.id,
    degree: area.connection_count,
  })), [data.areas]);

  return (
    <section className={styles.section} aria-label="Redes de ativos e conexões entre áreas">
      <article className={styles.card}>
        <header className={styles.header}>
          <div>
            <h2>Rede de ativos</h2>
            <p>Pontos representam ativos; as linhas mostram interoperações cadastradas.</p>
          </div>
          <span>{data.assets.length} ativos · {data.asset_connections.length} conexões</span>
        </header>
        <NetworkGraph
          nodes={assetNodes}
          links={data.asset_connections}
          areas={data.areas}
        />
        <p className={styles.hint}>Arraste para navegar · use a rolagem para aproximar · clique em um ponto para destacar suas conexões.</p>
      </article>

      <article className={styles.card}>
        <header className={styles.header}>
          <div>
            <h2>Conexões entre áreas</h2>
            <p>As linhas agregam as interoperações de ativos entre áreas distintas.</p>
          </div>
          <span>{data.area_connections.length} relações</span>
        </header>
        <NetworkGraph
          nodes={areaNodes}
          links={data.area_connections}
          showWeights
        />
        <p className={styles.hint}>O número sobre cada linha indica pares de ativos conectados entre as áreas.</p>
      </article>
    </section>
  );
}
