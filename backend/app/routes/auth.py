# FILE: backend/app/routes/auth.py

import random
from datetime import timedelta, datetime
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app.models.user import User
from ..utils.audit_logger import log_audit_event

# Blueprint for authentication-related endpoints
auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Handles user login.
    Requires email and password.
    Returns a JWT access token and user data upon successful authentication.
    """
    try:
        data = request.get_json()
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({"error": "Missing email or password"}), 400

        user = User.find_by_email(data['email'])

        if not user or not user.check_password(data['password']):
            # Use a generic message to prevent leaking information about which field was incorrect.
            return jsonify({"error": "Invalid email or password"}), 401

        # On successful login, update the last_login timestamp
        user.update_last_login()
        log_audit_event(str(user._id), "USER_LOGIN_SUCCESS")

        # Create the JSON Web Token with the user's ID and role.
        access_token = create_access_token(
            identity=str(user._id),
            additional_claims={"role": user.role}
        )

        return jsonify({
            "access_token": access_token,
            "user": user.to_dict()
        }), 200
    except Exception as e:
        import traceback
        print("[LOGIN ERROR]", e)
        traceback.print_exc()
        current_app.logger.error(f"[LOGIN ERROR] {e}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    Handles new user registration.
    Requires name, email, and password.
    Creates a new, verified user and returns an access token immediately.
    """
    data = request.get_json()
    if not data or not all(k in data for k in ['name', 'email', 'password']):
        return jsonify({"error": "Missing required fields: name, email, password"}), 400
    
    if User.find_by_email(data['email']):
        # Return a 409 Conflict status code if the email is already in use.
        return jsonify({"error": "Email already registered"}), 409
    
    try:
        # Create a new user instance (password will be hashed by the model).
        # New users are now auto-verified.
        user = User(
            name=data['name'],
            email=data['email'],
            password=data['password'],
            is_verified=True
        )
        user.save()
        log_audit_event(str(user._id), "USER_SIGNUP_INITIATED")
        
        # Auto-login after signup
        access_token = create_access_token(
            identity=str(user._id),
            additional_claims={"role": user.role}
        )
        
        return jsonify({
            "message": "User registered successfully.",
            "access_token": access_token,
            "user": user.to_dict()
        }), 201
        
    except Exception as e:
        current_app.logger.error(f"Error during user creation: {e}")
        return jsonify({"error": "Registration failed due to a server error."}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Fetches the profile of the currently authenticated user."""
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    return jsonify(user.to_dict()), 200