from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.conversation import Conversation, Message
from app.schemas.copilot import ChatRequest, ChatResponse, ConversationResponse, MessageResponse
from app.agents.copilot_agent import copilot_agent

router = APIRouter(prefix="/copilot", tags=["AI Copilot Agent"])


@router.post("/chat", response_model=ChatResponse)
def chat_with_copilot(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve or create Conversation
    if request.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == request.conversation_id,
            Conversation.user_id == current_user.id
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        title = request.message[:35] + "..." if len(request.message) > 35 else request.message
        conversation = Conversation(
            user_id=current_user.id,
            title=title
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # Record User Message
    user_msg = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message
    )
    db.add(user_msg)
    db.commit()

    # Agentic RAG Execution
    agent_output = copilot_agent.process_query(
        db=db,
        user_id=current_user.id,
        query=request.message,
        tax_year_filter=request.tax_year_filter or "2026"
    )

    # Record Assistant Response Message
    assistant_msg = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=agent_output["answer"],
        citations_json=agent_output["citations"],
        tools_used_json=agent_output["tools_used"],
        confidence_score=agent_output["confidence_score"]
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    msg_response = {
        "id": assistant_msg.id,
        "conversation_id": conversation.id,
        "role": assistant_msg.role,
        "content": assistant_msg.content,
        "citations": agent_output["citations"],
        "tools_used": agent_output["tools_used"],
        "confidence_score": assistant_msg.confidence_score,
        "created_at": assistant_msg.created_at
    }

    return {
        "conversation_id": conversation.id,
        "message": msg_response
    }


@router.get("/conversations", response_model=List[ConversationResponse])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    convs = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.updated_at.desc()).all()

    results = []
    for c in convs:
        msg_count = db.query(Message).filter(Message.conversation_id == c.id).count()
        results.append({
            "id": c.id,
            "user_id": c.user_id,
            "title": c.title,
            "created_at": c.created_at,
            "updated_at": c.updated_at,
            "message_count": msg_count,
            "messages": []
        })
    return results


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    messages = db.query(Message).filter(
        Message.conversation_id == conv.id
    ).order_by(Message.created_at.asc()).all()

    msg_responses = []
    for m in messages:
        msg_responses.append({
            "id": m.id,
            "conversation_id": m.conversation_id,
            "role": m.role,
            "content": m.content,
            "citations": m.citations_json or [],
            "tools_used": m.tools_used_json or [],
            "confidence_score": m.confidence_score or "High",
            "created_at": m.created_at
        })

    return {
        "id": conv.id,
        "user_id": conv.user_id,
        "title": conv.title,
        "created_at": conv.created_at,
        "updated_at": conv.updated_at,
        "message_count": len(messages),
        "messages": msg_responses
    }


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    db.delete(conv)
    db.commit()
    return None
