import networkx as nx
import logging
from typing import List, Dict

logger = logging.getLogger(__name__)

class IdentityGraphNetwork:
    """
    Graph-based Identity Relationship Network (GNN-lite).
    Detects fraud rings and synthetic identities by analyzing link properties.
    """
    def __init__(self):
        self.graph = nx.Graph()

    def build_graph_from_records(self, records: List[Dict]):
        """
        Builds a graph where Nodes = Users/Documents, Edges = Shared Attributes (IP, Address, DeviceID).
        """
        for record in records:
            user_node = f"user_{record.get('user_id')}"
            self.graph.add_node(user_node, type="user")
            
            # Link attributes
            if 'ip_address' in record:
                ip_node = f"ip_{record['ip_address']}"
                self.graph.add_node(ip_node, type="ip")
                self.graph.add_edge(user_node, ip_node, weight=1.0)
            
            if 'extracted_fields' in record:
                fields = record['extracted_fields']
                if 'aadhaar_number' in fields:
                    doc_node = f"aadhaar_{fields['aadhaar_number']}"
                    self.graph.add_node(doc_node, type="document")
                    self.graph.add_edge(user_node, doc_node, weight=2.0)

    def detect_fraud_communities(self, user_id: str) -> Dict:
        """
        Detects if a user belongs to a suspicious community (High-density cluster).
        Simulates GNN prediction by analyzing local graph topology.
        """
        user_node = f"user_{user_id}"
        if user_node not in self.graph:
            return {"risk_score": 0.0, "community_size": 0}

        # Find connected components (simple community detection)
        # In a real GNN, we'd run message passing here.
        subgraph = nx.ego_graph(self.graph, user_node, radius=2)
        community_size = len(subgraph.nodes())
        
        # Heuristic: A single user shouldn't be linked to many IPs or Documents immediately
        risk_score = 0.0
        if community_size > 5: # Threshold for suspicious linkage
            risk_score = min(100.0, (community_size - 5) * 10)
            
        return {
            "risk_score": risk_score,
            "community_size": community_size,
            "linked_nodes": list(subgraph.nodes())
        }
