# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Directory.Build.props ./
COPY ["src/binnakit_api.Domain/binnakit_api.Domain.csproj", "src/binnakit_api.Domain/"]
COPY ["src/binnakit_api.Application/binnakit_api.Application.csproj", "src/binnakit_api.Application/"]
COPY ["src/binnakit_api.Infrastructure/binnakit_api.Infrastructure.csproj", "src/binnakit_api.Infrastructure/"]
COPY ["src/binnakit_api.WebApi/binnakit_api.WebApi.csproj", "src/binnakit_api.WebApi/"]
RUN dotnet restore "src/binnakit_api.WebApi/binnakit_api.WebApi.csproj"

COPY . .
RUN dotnet publish "src/binnakit_api.WebApi/binnakit_api.WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080


EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "binnakit_api.WebApi.dll"]
